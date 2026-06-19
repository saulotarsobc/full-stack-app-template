import { z } from "zod";
import { MESSAGE_SCHEMA_VERSION } from "./envelope";
import { TaskTypeSchema } from "./tasks";

// Enum reconciliado (resolve o drift histórico): adota o superset que a API já
// usava (`info`/`warning`) — o worker antes só conseguia emitir 3 valores.
export const NotificationTypeSchema = z.enum(["in_progress", "success", "error", "info", "warning"]);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationTypes = {
  InProgress: "in_progress",
  Success: "success",
  Error: "error",
  Info: "info",
  Warning: "warning",
} as const satisfies Record<string, NotificationType>;

// Mensagem de status publicada pelo worker e consumida pela API (que reemite
// via WebSocket keyed por `task_id`).
export const NotificationMessageSchema = z.object({
  v: z.literal(MESSAGE_SCHEMA_VERSION),
  task_id: z.string().min(1),
  trace_id: z.string().min(1),
  task_type: TaskTypeSchema,
  type: NotificationTypeSchema,
  msg: z.string(),
  log: z.string().optional(),
  at: z.string().min(1), // ISO-8601
});
export type NotificationMessage = z.infer<typeof NotificationMessageSchema>;
