import {
  OLTS_DLQ_EXCHANGE,
  OLTS_EXCHANGE,
  OltsDlqQueues,
  OltsParkingQueues,
  OltsQueues,
  OltsRoutingKeys,
} from "@syntor-isp/common";
import { connect, type Channel, type ChannelModel } from "amqplib";
import { Logger } from "../logger.js";

const log = new Logger("RABBITMQ");

export interface Rabbit {
  conn: ChannelModel;
  ch: Channel;
}

export async function connectRabbit(url: string): Promise<Rabbit> {
  const conn = await connect(url);
  const ch = await conn.createChannel();

  await ch.prefetch(1);

  // Exchange principal
  await ch.assertExchange(OLTS_EXCHANGE, "topic", { durable: true });

  // Exchange DLQ (direct — cada fila DLQ tem sua própria routing key)
  await ch.assertExchange(OLTS_DLQ_EXCHANGE, "direct", { durable: true });

  // Fila de notificações — sem DLQ (apenas publicação)
  await declareQueue(ch, OltsQueues.Notifications, OltsRoutingKeys.Notifications);

  // Filas consumer — com argumentos de dead-letter
  await declareConsumerQueue(ch, OltsQueues.Provision, OltsRoutingKeys.Provision);
  await declareConsumerQueue(ch, OltsQueues.Deprovision, OltsRoutingKeys.Deprovision);
  await declareConsumerQueue(ch, OltsQueues.Reboot, OltsRoutingKeys.Reboot);

  // Filas DLQ (sink) — falhas terminais de processamento
  await declareDLQ(ch, OltsDlqQueues.Provision);
  await declareDLQ(ch, OltsDlqQueues.Deprovision);
  await declareDLQ(ch, OltsDlqQueues.Reboot);

  // Filas de parking — mensagens fora do contrato (JSON/schema inválido).
  // Separadas da DLQ: inspecionáveis, nunca re-entregues, não derrubam o worker.
  await declareParking(ch, OltsParkingQueues.Provision);
  await declareParking(ch, OltsParkingQueues.Deprovision);
  await declareParking(ch, OltsParkingQueues.Reboot);

  log.info("Conectado ao RabbitMQ — topologia declarada");

  return { conn, ch };
}

// Fila simples (notificações)
async function declareQueue(ch: Channel, queue: string, bindKey: string): Promise<void> {
  const q = await ch.assertQueue(queue, { durable: true });
  await ch.bindQueue(q.queue, OLTS_EXCHANGE, bindKey);
}

// Filas consumer com dead-letter configurado
async function declareConsumerQueue(ch: Channel, queue: string, bindKey: string): Promise<void> {
  const q = await ch.assertQueue(queue, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": OLTS_DLQ_EXCHANGE,
      "x-dead-letter-routing-key": `${queue}-dlq`,
      "x-message-ttl": 60_000, // segurança: expira em 60s se não consumido
    },
  });
  await ch.bindQueue(q.queue, OLTS_EXCHANGE, bindKey);
}

// Filas DLQ sink (routing key = nome da própria fila)
async function declareDLQ(ch: Channel, queue: string): Promise<void> {
  const q = await ch.assertQueue(queue, {
    durable: true,
  });
  await ch.bindQueue(q.queue, OLTS_DLQ_EXCHANGE, queue);
}

// Filas de parking — duráveis e standalone (recebem via sendToQueue)
async function declareParking(ch: Channel, queue: string): Promise<void> {
  await ch.assertQueue(queue, {
    durable: true,
  });
}
