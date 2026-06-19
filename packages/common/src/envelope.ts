import { z } from "zod";
import { DeviceProfileSchema } from "./device";
import { DeprovisionPayloadSchema, ProvisionPayloadSchema, RebootPayloadSchema, TaskTypes } from "./tasks";

// Versão do schema de mensagens. Bump quando houver mudança incompatível no
// envelope — consumidores podem rejeitar/rotear versões que não conhecem.
export const MESSAGE_SCHEMA_VERSION = 1;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Campos comuns a todo envelope, independentemente da tarefa.
const baseEnvelope = {
  v: z.literal(MESSAGE_SCHEMA_VERSION),
  task_id: z.string().regex(UUID_RE),
  idempotency_key: z.string().min(1),
  issued_at: z.string().min(1), // ISO-8601 gerado pelo produtor
  trace_id: z.string().min(1), // observabilidade ponta a ponta
  device: DeviceProfileSchema,
};

export const ProvisionEnvelopeSchema = z.object({
  ...baseEnvelope,
  task_type: z.literal(TaskTypes.Provision),
  payload: ProvisionPayloadSchema,
});
export type ProvisionEnvelope = z.infer<typeof ProvisionEnvelopeSchema>;

export const DeprovisionEnvelopeSchema = z.object({
  ...baseEnvelope,
  task_type: z.literal(TaskTypes.Deprovision),
  payload: DeprovisionPayloadSchema,
});
export type DeprovisionEnvelope = z.infer<typeof DeprovisionEnvelopeSchema>;

export const RebootEnvelopeSchema = z.object({
  ...baseEnvelope,
  task_type: z.literal(TaskTypes.Reboot),
  payload: RebootPayloadSchema,
});
export type RebootEnvelope = z.infer<typeof RebootEnvelopeSchema>;

// União discriminada por `task_type` — `safeParse` valida o envelope inteiro
// e estreita o tipo do payload conforme a tarefa.
export const MessageEnvelopeSchema = z.discriminatedUnion("task_type", [
  ProvisionEnvelopeSchema,
  DeprovisionEnvelopeSchema,
  RebootEnvelopeSchema,
]);
export type MessageEnvelope = z.infer<typeof MessageEnvelopeSchema>;
