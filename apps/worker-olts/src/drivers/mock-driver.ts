import type {
  DeprovisionInput,
  DriverResult,
  OltConnection,
  OltDriver,
  OltDriverContext,
  ProvisionInput,
  RebootInput,
} from "@syntor-isp/olt-driver-core";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Driver simulado — reproduz o fluxo de passos do provisionamento sem tocar em
 * hardware. Mantém o comportamento atual enquanto o driver real (Intelbras8820i)
 * não está plugado. Trocar pelo driver real é só registrar outra fábrica no
 * registry — a orquestração (ProvisionService) não muda.
 */
export class MockOltDriver implements OltDriver {
  constructor(private readonly connection: OltConnection) {}

  async connect(): Promise<void> {
    // sem conexão real
  }

  async disconnect(): Promise<void> {
    // sem conexão real
  }

  async provision(_input: ProvisionInput, ctx: OltDriverContext): Promise<DriverResult> {
    await sleep(3000);

    const steps = [
      "Iniciando processo de provisionamento",
      "Conectando a olt",
      "Configurando porta para a ONT",
      "Aplicando perfil de serviço",
      "Autenticando ONT",
      "Registrando ONT na OLT",
    ];

    for (let i = 0; i < steps.length; i++) {
      await ctx.progress({ msg: steps[i]!, log: i === 0 ? "" : "INTERLBRAS: ..." });
      await sleep(2000);
    }

    return { log: "INTERLBRAS: ..." };
  }

  async deprovision(_input: DeprovisionInput, ctx: OltDriverContext): Promise<DriverResult> {
    await sleep(1000);
    await ctx.progress({ msg: "Removendo ONT da OLT", log: "INTERLBRAS: ..." });
    await sleep(1000);
    return { log: "INTERLBRAS: ..." };
  }

  async reboot(_input: RebootInput, ctx: OltDriverContext): Promise<DriverResult> {
    await sleep(1000);
    await ctx.progress({ msg: "Reiniciando ONT", log: "INTERLBRAS: ..." });
    await sleep(1000);
    return { log: "INTERLBRAS: ..." };
  }
}
