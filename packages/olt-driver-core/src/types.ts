// Dados de conexão já resolvidos (credenciais do credentialRef já materializadas
// pelo worker). Independente do contrato de mensageria — driver-core não conhece
// o envelope, só o que precisa para falar com o device.
export type OltConnection = {
  host: string;
  port: number;
  protocol: "ssh" | "telnet";
  user: string;
  password: string;
  timeout?: number;
};

// Callback de progresso: cada passo reportado pelo driver vira uma notificação
// `in_progress` no worker.
export type ProgressUpdate = { msg: string; log?: string };
export type ProgressFn = (update: ProgressUpdate) => void | Promise<void>;

export type ProvisionInput = { ont_id: string };
export type DeprovisionInput = { ont_id: string };
export type RebootInput = { ont_id: string };

// Resultado terminal de uma operação. `log` opcional alimenta a notificação final.
export type DriverResult = { log?: string };
