import { createLogger } from "@/logger.js";
import { decrementInFlight, incrementInFlight } from "@/shutdown.js";
import {
  NotificationTypes,
  TaskTypes,
  ValidationError,
} from "@/types/index.js";
import { Channel } from "amqplib";
import { NotificationService } from "../notification/service.js";
import { DeprovisionService } from "./service.js";

const log = createLogger("DEPROVISION");

export async function startDeprovisionConsumer(
  ch: Channel,
  service: DeprovisionService,
  notifier: NotificationService,
): Promise<string> {
  const { consumerTag } = await ch.consume(
    "olts-deprovision",
    async (msg) => {
      if (!msg) return;

      incrementInFlight();

      let taskId = "unknown";
      try {
        const raw = JSON.parse(msg.content.toString()) as Record<
          string,
          unknown
        >;
        if (typeof raw["task_id"] === "string") taskId = raw["task_id"];
      } catch {
        // ignorar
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

        try {
          await notifier.publish({
            task_id: taskId,
            task_type: TaskTypes.Deprovision,
            msg: `Erro no desprovisionamento: ${errorMsg}`,
            type: NotificationTypes.Error,
          });
        } catch (notifyErr) {
          log.error("Falha ao publicar notificação de erro", {
            error: String(notifyErr),
          });
        }

        ch.nack(msg, false, false);
      } finally {
        decrementInFlight();
      }
    },
    { noAck: false },
  );

  return consumerTag;
}
