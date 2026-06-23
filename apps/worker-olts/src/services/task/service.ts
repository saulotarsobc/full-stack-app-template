import { NotificationTypes, type MessageEnvelope } from "@syntor-isp/common";
import type { DriverRegistry, DriverResult, OltDriver, OltDriverContext } from "@syntor-isp/olt-driver-core";
import { resolveConnection } from "../../drivers/registry.js";
import { Logger } from "../../logger.js";
import { NotificationService } from "../notification/service.js";

// Mensagem final de sucesso por tipo de tarefa.
const SUCCESS_MSG: Record<MessageEnvelope["task_type"], string> = {
  provision: "Provisionamento concluído",
  deprovision: "Desprovisionamento concluído",
  reboot: "Reboot concluído",
};

export class TaskService {
  private logger = new Logger(TaskService.name);

  constructor(
    private readonly notifier: NotificationService,
    private readonly registry: DriverRegistry,
  ) {}

  async execute(env: MessageEnvelope): Promise<void> {
    const { device, task_id, trace_id, task_type } = env;

    this.logger.info("Executando tarefa", {
      task_id,
      trace_id,
      task_type,
      olt: device.olt_id,
      model: `${device.brand}:${device.model}`,
    });

    // Seleciona o driver pela identidade do device (vinda do envelope).
    const factory = this.registry.resolve(device.brand, device.model);
    const connection = await resolveConnection(device);
    const driver = factory(connection);

    // Cada passo do driver vira uma notificação `in_progress`.
    const ctx: OltDriverContext = {
      progress: async (update) => {
        await this.notifier.publish({
          task_id,
          trace_id,
          task_type,
          type: NotificationTypes.InProgress,
          msg: update.msg,
          log: update.log,
        });
      },
    };

    await driver.connect();
    try {
      const result = await this.run(driver, env, ctx);

      await this.notifier.publish({
        task_id,
        trace_id,
        task_type,
        type: NotificationTypes.Success,
        msg: SUCCESS_MSG[task_type],
        log: result.log,
      });
    } finally {
      await driver.disconnect();
    }
  }

  // Despacha para o método do driver conforme o tipo da tarefa.
  private run(driver: OltDriver, env: MessageEnvelope, ctx: OltDriverContext): Promise<DriverResult> {
    switch (env.task_type) {
      case "provision":
        return driver.provision({ ont_id: env.payload.ont_id }, ctx);
      case "deprovision":
        return driver.deprovision({ ont_id: env.payload.ont_id }, ctx);
      case "reboot":
        return driver.reboot({ ont_id: env.payload.ont_id }, ctx);
    }
  }
}
