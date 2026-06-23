import {
  MESSAGE_SCHEMA_VERSION,
  OLTS_EXCHANGE,
  OltsRoutingKeys,
  type NotificationMessage,
  type NotificationType,
  type TaskType,
} from "@syntor-isp/common";
import type { Channel } from "amqplib";
import { Logger } from "../../logger.js";

// Campos de domínio que o chamador fornece; `v` e `at` são carimbados aqui,
// garantindo que toda notificação saia no contrato compartilhado.
export type NotificationInput = {
  task_id: string;
  trace_id: string;
  task_type: TaskType;
  type: NotificationType;
  msg: string;
  log?: string;
};

export class NotificationService {
  private logger = new Logger(NotificationService.name);

  constructor(private readonly ch: Channel) {}

  async publish(input: NotificationInput): Promise<void> {
    const message: NotificationMessage = {
      v: MESSAGE_SCHEMA_VERSION,
      at: new Date().toISOString(),
      ...input,
    };

    const body = Buffer.from(JSON.stringify(message));

    this.ch.publish(OLTS_EXCHANGE, OltsRoutingKeys.Notifications, body, {
      contentType: "application/json",
      deliveryMode: 2, // persistent
    });

    this.logger.info("Publicado", {
      task_id: message.task_id,
      trace_id: message.trace_id,
      type: message.type,
      msg: message.msg,
    });
  }
}
