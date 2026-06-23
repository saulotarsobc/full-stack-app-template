import { OltsParkingQueues, OltsQueues, TaskTypes } from "@syntor-isp/common";
import "@syntor-isp/env";
import { load } from "./configs/config.js";
import { driverRegistry } from "./drivers/registry.js";
import { Logger } from "./logger.js";
import { connectRabbit } from "./rabbitmq/rabbitmq.js";
import { NotificationService } from "./services/notification/service.js";
import { startTaskConsumer } from "./services/task/consumer.js";
import { TaskService } from "./services/task/service.js";
import { getInFlight } from "./shutdown.js";

const log = new Logger("MAIN");

const cfg = load();
const rmq = await connectRabbit(cfg.rabbitURL);

const notificationService = new NotificationService(rmq.ch);
const taskService = new TaskService(notificationService, driverRegistry);

// Um consumer por tipo de tarefa — provision, deprovision e reboot.
const consumerTags = await Promise.all([
  startTaskConsumer(
    rmq.ch,
    { queue: OltsQueues.Provision, parkingQueue: OltsParkingQueues.Provision, taskType: TaskTypes.Provision },
    taskService,
    notificationService,
  ),
  startTaskConsumer(
    rmq.ch,
    { queue: OltsQueues.Deprovision, parkingQueue: OltsParkingQueues.Deprovision, taskType: TaskTypes.Deprovision },
    taskService,
    notificationService,
  ),
  startTaskConsumer(
    rmq.ch,
    { queue: OltsQueues.Reboot, parkingQueue: OltsParkingQueues.Reboot, taskType: TaskTypes.Reboot },
    taskService,
    notificationService,
  ),
]);

log.info("Workers iniciados — aguardando mensagens");

// ── Graceful shutdown ─────────────────────────────────────────────────────────
async function shutdown(signal: string): Promise<void> {
  log.info(`Sinal recebido: ${signal} — iniciando shutdown`);

  // 1. Parar de aceitar novas mensagens
  await Promise.all(consumerTags.map((tag) => rmq.ch.cancel(tag)));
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
