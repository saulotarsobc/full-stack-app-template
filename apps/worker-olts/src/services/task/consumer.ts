import { NotificationTypes, TaskType, extractTaskId, safeParseEnvelope } from "@syntor-isp/common";
import { Channel } from "amqplib";
import { Logger } from "../../logger.js";
import { decrementInFlight, incrementInFlight } from "../../shutdown.js";
import { NotificationService } from "../notification/service.js";
import { TaskService } from "./service.js";

export type ConsumerConfig = {
  queue: string;
  parkingQueue: string;
  taskType: TaskType;
};

// Consumer genérico para qualquer tipo de tarefa OLT (provision/deprovision/reboot).
// Valida o envelope no boundary; mensagem fora do contrato vai para a parking
// (não derruba o worker nem re-tenta infinitamente).
export async function startTaskConsumer(
  ch: Channel,
  cfg: ConsumerConfig,
  service: TaskService,
  notifier: NotificationService,
): Promise<string> {
  const log = new Logger(`CONSUMER:${cfg.taskType}`);

  const { consumerTag } = await ch.consume(
    cfg.queue,
    async (msg) => {
      if (!msg) return;

      incrementInFlight();

      try {
        const parsed = safeParseEnvelope(msg.content);

        if (!parsed.ok || parsed.value.task_type !== cfg.taskType) {
          const taskId = extractTaskId(msg.content);
          const reason = parsed.ok
            ? `task_type inesperado na fila ${cfg.queue}: ${parsed.value.task_type}`
            : (parsed as any).error;

          log.error("Mensagem inválida — enviando para parking", { task_id: taskId, error: reason });

          ch.sendToQueue(cfg.parkingQueue, msg.content, {
            contentType: "application/json",
            deliveryMode: 2,
          });
          ch.ack(msg);
          return;
        }

        const env = parsed.value;

        try {
          await service.execute(env);
          ch.ack(msg);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : String(err);

          log.error("Falha ao processar mensagem — enviando para DLQ", {
            task_id: env.task_id,
            trace_id: env.trace_id,
            error: errorMsg,
          });

          try {
            await notifier.publish({
              task_id: env.task_id,
              trace_id: env.trace_id,
              task_type: cfg.taskType,
              msg: `Erro: ${errorMsg}`,
              type: NotificationTypes.Error,
            });
          } catch (notifyErr) {
            log.error("Falha ao publicar notificação de erro", { error: String(notifyErr) });
          }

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
