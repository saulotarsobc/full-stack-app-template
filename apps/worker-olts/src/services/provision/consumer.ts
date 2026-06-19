import {
  NotificationTypes,
  OltsParkingQueues,
  OltsQueues,
  TaskTypes,
  extractTaskId,
  safeParseEnvelope,
  type ProvisionEnvelope,
} from "@syntor-isp/common";
import { Channel } from "amqplib";
import { Logger } from "../../logger.js";
import { decrementInFlight, incrementInFlight } from "../../shutdown.js";
import { NotificationService } from "../notification/service.js";
import { ProvisionService } from "./service.js";

const log = new Logger("PROVISION");

export async function startProvisionConsumer(
  ch: Channel,
  service: ProvisionService,
  notifier: NotificationService,
): Promise<string> {
  const { consumerTag } = await ch.consume(
    OltsQueues.Provision,
    async (msg) => {
      if (!msg) return;

      incrementInFlight();

      try {
        const parsed = safeParseEnvelope(msg.content);

        // Mensagem fora do contrato (JSON/schema inválido ou tarefa errada na fila):
        // vai para parking — não derruba o worker nem re-tenta infinitamente.
        if (!parsed.ok || parsed.value.task_type !== TaskTypes.Provision) {
          const taskId = extractTaskId(msg.content);
          const reason = parsed.ok
            ? `task_type inesperado na fila de provision: ${parsed.value.task_type}`
            : parsed.error;

          log.error("Mensagem inválida — enviando para parking", { task_id: taskId, error: reason });

          ch.sendToQueue(OltsParkingQueues.Provision, msg.content, {
            contentType: "application/json",
            deliveryMode: 2,
          });
          ch.ack(msg);
          return;
        }

        const envelope: ProvisionEnvelope = parsed.value;

        try {
          await service.execute(envelope);
          ch.ack(msg);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : String(err);

          log.error("Falha ao processar mensagem — enviando para DLQ", {
            task_id: envelope.task_id,
            trace_id: envelope.trace_id,
            error: errorMsg,
          });

          // Notifica o chamador que a tarefa falhou
          try {
            await notifier.publish({
              task_id: envelope.task_id,
              trace_id: envelope.trace_id,
              task_type: TaskTypes.Provision,
              msg: `Erro no provisionamento: ${errorMsg}`,
              type: NotificationTypes.Error,
            });
          } catch (notifyErr) {
            log.error("Falha ao publicar notificação de erro", {
              error: String(notifyErr),
            });
          }

          // nack sem requeue — mensagem vai para a DLQ
          ch.nack(msg, false, false);
        }
      } finally {
        decrementInFlight();
      }
    },
    { noAck: false },
  );

  return consumerTag;
}
