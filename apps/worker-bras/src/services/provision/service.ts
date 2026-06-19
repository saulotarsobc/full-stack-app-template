import { createLogger } from "../../logger.js";
import {
  NotificationTypes,
  TaskTypes,
  validateRequest,
} from "../../types/index.js";
import { NotificationService } from "../notification/service.js";

const log = createLogger("PROVISION");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class ProvisionService {
  constructor(private readonly notifier: NotificationService) {}

  async execute(body: Buffer): Promise<void> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(body.toString());
    } catch (err) {
      throw new Error(`JSON inválido: ${err}`);
    }

    const req = validateRequest(parsed);
    const taskID = req.task_id;
    // const oltID = req.payload.olt_id;
    // const ontID = req.payload.ont_id;

    // Esperar 3 segundos
    await sleep(3000);

    const steps = [
      {
        msg: "Iniciando processo de provisionamento",
        log: "",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Conectando a olt",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Configurando porta para a ONT",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Aplicando perfil de serviço",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Autenticando ONT",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Registrando ONT na OLT",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.InProgress,
      },
      {
        msg: "Provisionamento concluído",
        log: "INTERLBRAS: ...",
        t: NotificationTypes.Success,
      },
    ];

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i]!;
      log.info(`Step ${i + 1}/${steps.length} — ${step.msg}`, {
        task_id: taskID,
      });

      await this.notifier.publish({
        task_id: taskID,
        task_type: TaskTypes.Provision,
        msg: step.msg,
        type: step.t,
        log: step.log,
      });

      if (i < steps.length - 1) {
        await sleep(2000);
      }
    }
  }
}
