// Topologia canônica do RabbitMQ para os devices OLT.
// Fonte única da verdade — API e worker importam daqui, eliminando
// a divergência de strings (ex.: o antigo typo "olt.provsion").

export const OLTS_EXCHANGE = "olts";
export const OLTS_DLQ_EXCHANGE = "olts.dlq";

export const OltsRoutingKeys = {
  Provision: "olts.provision",
  Deprovision: "olts.deprovision",
  Reboot: "olts.reboot",
  Notifications: "olts.notifications",
} as const;

export type OltsRoutingKey = (typeof OltsRoutingKeys)[keyof typeof OltsRoutingKeys];

// Filas de trabalho consumidas pelo worker.
export const OltsQueues = {
  Provision: "olts-provision",
  Deprovision: "olts-deprovision",
  Reboot: "olts-reboot",
  Notifications: "olts-notifications",
} as const;

export type OltsQueue = (typeof OltsQueues)[keyof typeof OltsQueues];

// Filas DLQ (sink) — mensagens que falharam terminalmente.
export const OltsDlqQueues = {
  Provision: "olts-provision-dlq",
  Deprovision: "olts-deprovision-dlq",
  Reboot: "olts-reboot-dlq",
} as const;

// Filas de "parking" — mensagens inválidas (não revalidáveis: schema/JSON quebrado).
// Separadas da DLQ para inspeção: não são re-entregues nem fazem o worker cair.
export const OltsParkingQueues = {
  Provision: "olts-provision-parking",
  Deprovision: "olts-deprovision-parking",
  Reboot: "olts-reboot-parking",
} as const;
