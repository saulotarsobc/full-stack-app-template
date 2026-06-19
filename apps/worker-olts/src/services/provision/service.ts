import { NotificationTypes, TaskTypes, type ProvisionEnvelope } from "@syntor-isp/common";
import type { DriverRegistry } from "@syntor-isp/olt-driver-core";
import { resolveConnection } from "../../drivers/registry.js";
import { Logger } from "../../logger.js";
import { NotificationService } from "../notification/service.js";

const log = new Logger("PROVISION");

export class ProvisionService {
  constructor(
    private readonly notifier: NotificationService,
    private readonly registry: DriverRegistry,
  ) {}

  async execute(env: ProvisionEnvelope): Promise<void> {
    const { device, task_id, trace_id } = env;

    log.info("Provisionando", { task_id, trace_id, olt: device.olt_id, model: `${device.brand}:${device.model}` });

    // Seleciona o driver pela identidade do device (vinda do envelope).
    const factory = this.registry.resolve(device.brand, device.model);
    const connection = await resolveConnection(device);
    const driver = factory(connection);

    // Cada passo do driver vira uma notificação `in_progress`.
    const progress = async (update: { msg: string; log?: string }): Promise<void> => {
      await this.notifier.publish({
        task_id,
        trace_id,
        task_type: TaskTypes.Provision,
        type: NotificationTypes.InProgress,
        msg: update.msg,
        log: update.log,
      });
    };

    await driver.connect();
    try {
      const result = await driver.provision({ ont_id: env.payload.ont_id }, { progress });

      await this.notifier.publish({
        task_id,
        trace_id,
        task_type: TaskTypes.Provision,
        type: NotificationTypes.Success,
        msg: "Provisionamento concluído",
        log: result.log,
      });
    } finally {
      await driver.disconnect();
    }
  }
}
