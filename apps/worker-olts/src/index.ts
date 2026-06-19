import { load } from "./configs/config.js";
import { driverRegistry } from "./drivers/registry.js";
import { Logger } from "./logger.js";
import { connectRabbit } from "./rabbitmq/rabbitmq.js";
import { NotificationService } from "./services/notification/service.js";
import { startProvisionConsumer } from "./services/provision/consumer.js";
import { ProvisionService } from "./services/provision/service.js";
import { getInFlight } from "./shutdown.js";

const log = new Logger("MAIN");

const cfg = load();
const rmq = await connectRabbit(cfg.rabbitURL);

const notificationService = new NotificationService(rmq.ch);
const provisionService = new ProvisionService(notificationService, driverRegistry);

const provisionTag = await startProvisionConsumer(rmq.ch, provisionService, notificationService);

log.info("Workers iniciados — aguardando mensagens");

// ── Graceful shutdown ─────────────────────────────────────────────────────────
async function shutdown(signal: string): Promise<void> {
  log.info(`Sinal recebido: ${signal} — iniciando shutdown`);

  // 1. Parar de aceitar novas mensagens
  await rmq.ch.cancel(provisionTag);
  log.info("Consumers cancelados — aguardando mensagens em andamento");

  // 2. Aguardar mensagens in-flight (poll a cada 100ms, max 30s)
  const deadline = Date.now() + 30_000;
  while (getInFlight() > 0 && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 100));
  }

  if (getInFlight() > 0) {
    log.warn(`Deadline de shutdown atingido com ${getInFlight()} mensagem(ns) ainda em andamento`);
  }

  // 3. Fechar canal e conexão
  await rmq.ch.close();
  await rmq.conn.close();
  log.info("Conexão encerrada — saindo");
  process.exit(0);
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
