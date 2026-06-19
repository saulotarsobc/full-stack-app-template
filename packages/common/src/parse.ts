import { MessageEnvelopeSchema, type MessageEnvelope } from "./envelope";
import { NotificationMessageSchema, type NotificationMessage } from "./notification";

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

function toText(raw: Buffer | string): string {
  return typeof raw === "string" ? raw : raw.toString("utf8");
}

function parseJson(raw: Buffer | string): ParseResult<unknown> {
  try {
    return { ok: true, value: JSON.parse(toText(raw)) as unknown };
  } catch (err) {
    return {
      ok: false,
      error: `JSON inválido: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

// Valida um envelope vindo da fila. Use no boundary do consumer: em caso de
// falha, NÃO derrube o worker — roteie para a fila de parking.
export function safeParseEnvelope(raw: Buffer | string): ParseResult<MessageEnvelope> {
  const json = parseJson(raw);
  if (!json.ok) return json;

  const result = MessageEnvelopeSchema.safeParse(json.value);
  if (!result.success) {
    return { ok: false, error: result.error.message };
  }
  return { ok: true, value: result.data };
}

// Valida uma notificação vinda do worker (usado pela API antes de reemitir).
export function safeParseNotification(raw: Buffer | string): ParseResult<NotificationMessage> {
  const json = parseJson(raw);
  if (!json.ok) return json;

  const result = NotificationMessageSchema.safeParse(json.value);
  if (!result.success) {
    return { ok: false, error: result.error.message };
  }
  return { ok: true, value: result.data };
}

// Extração best-effort do task_id para logar mesmo quando o envelope é inválido.
export function extractTaskId(raw: Buffer | string): string {
  const json = parseJson(raw);
  if (
    json.ok &&
    json.value &&
    typeof json.value === "object" &&
    typeof (json.value as Record<string, unknown>).task_id === "string"
  ) {
    return (json.value as Record<string, string>).task_id;
  }
  return "unknown";
}
