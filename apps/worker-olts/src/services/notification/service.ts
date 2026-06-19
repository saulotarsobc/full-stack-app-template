import type { Channel } from "amqplib";
import { createLogger } from "../../logger.js";
import { Notification } from "../../types/index.js";

const log = createLogger("NOTIFICATION");

export class NotificationService {
  constructor(private readonly ch: Channel) {}

  async publish(n: Notification): Promise<void> {
    const body = Buffer.from(JSON.stringify(n));

    this.ch.publish("olts", "olts.notifications", body, {
      contentType: "application/json",
      deliveryMode: 2, // persistent
    });

    log.info("Publicado", {
      task_id: n.task_id,
      type: n.type,
      msg: n.msg,
    });
  }
}
