import { Channel } from "amqplib";
import { createLogger } from "../../logger.js";
import { decrementInFlight, incrementInFlight } from "../../shutdown.js";
import {
  NotificationTypes,
  TaskTypes,
  ValidationError,
} from "../../types/index.js";
import { NotificationService } from "../notification/service.js";
import { ProvisionService } from "./service.js";

const log = createLogger("PROVISION");

export async function startProvisionConsumer(
  ch: Channel,
  service: ProvisionService,
  notifier: NotificationService,
): Promise<string> {
  const { consumerTag } = await ch.consume(
    "olts-provision",
    async (msg) => {
      if (!msg) return;

      incrementInFlight();

      // Extração best-effort do task_id para logar mesmo com JSON inválido
      let taskId = "unknown";
      try {
        const raw = JSON.parse(msg.content.toString()) as Record<
          string,
          unknown
        >;
        if (typeof raw["task_id"] === "string") taskId = raw["task_id"];
      } catch {
        // ignorar — a validação real acontece dentro de service.execute()
      }

      try {
        await service.execute(msg.content);
        ch.ack(msg);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        const isValidation = err instanceof ValidationError;

        log.error("Falha ao processar mensagem — enviando para DLQ", {
          task_id: taskId,
          error: errorMsg,
          validation: isValidation,
        });

        // Notifica o chamador que a tarefa falhou
        try {
          await notifier.publish({
            task_id: taskId,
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
      } finally {
        decrementInFlight();
      }
    },
    { noAck: false },
  );

  return consumerTag;
}
