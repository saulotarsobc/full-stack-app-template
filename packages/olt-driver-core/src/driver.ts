import type { DeprovisionInput, DriverResult, ProgressFn, ProvisionInput, RebootInput } from "./types";

// Contexto passado a cada operação — hoje só o callback de progresso.
export interface OltDriverContext {
  progress: ProgressFn;
}

/**
 * Contrato que todo driver de OLT (marca/modelo) implementa. O worker abre a
 * conexão, executa a operação reportando progresso, e sempre fecha em `finally`.
 * Novos modelos/marcas implementam esta interface e se registram no DriverRegistry.
 */
export interface OltDriver {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  provision(input: ProvisionInput, ctx: OltDriverContext): Promise<DriverResult>;
  deprovision(input: DeprovisionInput, ctx: OltDriverContext): Promise<DriverResult>;
  reboot(input: RebootInput, ctx: OltDriverContext): Promise<DriverResult>;
}
