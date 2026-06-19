import { z } from "zod";

// Tipos de tarefa suportados pelos workers de OLT.
export const TaskTypeSchema = z.enum(["provision", "deprovision", "reboot"]);
export type TaskType = z.infer<typeof TaskTypeSchema>;

export const TaskTypes = {
  Provision: "provision",
  Deprovision: "deprovision",
  Reboot: "reboot",
} as const satisfies Record<string, TaskType>;

// Payloads por tarefa. Hoje só identificam a ONT/ONU; conforme novos modelos
// exigirem (gpon/onu/serial/perfil de serviço), os campos entram aqui — um
// único lugar, validado, compartilhado por API e worker.
export const ProvisionPayloadSchema = z.object({
  ont_id: z.string().min(1),
});
export type ProvisionPayload = z.infer<typeof ProvisionPayloadSchema>;

export const DeprovisionPayloadSchema = z.object({
  ont_id: z.string().min(1),
});
export type DeprovisionPayload = z.infer<typeof DeprovisionPayloadSchema>;

export const RebootPayloadSchema = z.object({
  ont_id: z.string().min(1),
});
export type RebootPayload = z.infer<typeof RebootPayloadSchema>;
