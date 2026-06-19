import { Channel, ChannelModel, connect } from "amqplib";
import { createLogger } from "../logger.js";

const log = createLogger("RABBITMQ");

export interface Rabbit {
  conn: ChannelModel;
  ch: Channel;
}

export async function connectRabbit(url: string): Promise<Rabbit> {
  const conn = await connect(url);
  const ch = await conn.createChannel();

  await ch.prefetch(1);

  // Exchange principal
  await ch.assertExchange("olts", "topic", { durable: true });

  // Exchange DLQ (direct — cada fila DLQ tem sua própria routing key)
  await ch.assertExchange("olts.dlq", "direct", { durable: true });

  // Fila de notificações — sem DLQ (apenas publicação)
  await declareQueue(ch, "olts-notifications", "olts.notifications");

  // Filas consumer — com argumentos de dead-letter
  await declareConsumerQueue(ch, "olts-provision", "olts.provision");
  await declareConsumerQueue(ch, "olts-deprovision", "olts.deprovision");
  await declareConsumerQueue(ch, "olts-reboot", "olts.reboot");

  // Filas DLQ (sink)
  await declareDLQ(ch, "olts-provision-dlq", "olts-provision-dlq");
  await declareDLQ(ch, "olts-deprovision-dlq", "olts-deprovision-dlq");
  await declareDLQ(ch, "olts-reboot-dlq", "olts-reboot-dlq");

  log.info("Conectado ao RabbitMQ — topologia declarada");

  return { conn, ch };
}

// Fila simples (notificações)
async function declareQueue(
  ch: Channel,
  queue: string,
  bindKey: string,
): Promise<void> {
  const q = await ch.assertQueue(queue, { durable: true });
  await ch.bindQueue(q.queue, "olts", bindKey);
}

// Filas consumer com dead-letter configurado
async function declareConsumerQueue(
  ch: Channel,
  queue: string,
  bindKey: string,
): Promise<void> {
  const q = await ch.assertQueue(queue, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": "olts.dlq",
      "x-dead-letter-routing-key": `${queue}-dlq`,
      "x-message-ttl": 60_000, // segurança: expira em 60s se não consumido
    },
  });
  await ch.bindQueue(q.queue, "olts", bindKey);
}

// Filas DLQ sink
async function declareDLQ(
  ch: Channel,
  queue: string,
  bindKey: string,
): Promise<void> {
  const q = await ch.assertQueue(queue, { durable: true });
  await ch.bindQueue(q.queue, "olts.dlq", bindKey);
}
