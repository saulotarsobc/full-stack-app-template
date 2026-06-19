// Notification
export type NotificationType = "in_progress" | "success" | "error";
export type TaskType = "provision" | "deprovision" | "reboot";

export const NotificationTypes = {
  InProgress: "in_progress" as NotificationType,
  Success: "success" as NotificationType,
  Error: "error" as NotificationType,
};

export const TaskTypes = {
  Provision: "provision" as TaskType,
  Deprovision: "deprovision" as TaskType,
  Reboot: "reboot" as TaskType,
};

export interface Notification {
  task_id: string;
  task_type: TaskType;
  msg: string;
  type: NotificationType;
  log?: string;
}

// Shared request shape (provision / deprovision / reboot)
export interface Payload {
  olt_id: string;
  ont_id: string;
}

export interface Request {
  task_id: string;
  payload: Payload;
}

// Validation

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function validateRequest(raw: unknown): Request {
  if (typeof raw !== "object" || raw === null) {
    throw new ValidationError("Payload deve ser um objeto JSON");
  }

  const obj = raw as Record<string, unknown>;

  if (typeof obj["task_id"] !== "string" || obj["task_id"].trim() === "") {
    throw new ValidationError("Campo ausente ou vazio: task_id");
  }

  const payload = obj["payload"];
  if (typeof payload !== "object" || payload === null) {
    throw new ValidationError("Campo ausente: payload");
  }

  const p = payload as Record<string, unknown>;

  if (typeof p["olt_id"] !== "string" || p["olt_id"].trim() === "") {
    throw new ValidationError("Campo ausente ou vazio: payload.olt_id");
  }

  if (typeof p["ont_id"] !== "string" || p["ont_id"].trim() === "") {
    throw new ValidationError("Campo ausente ou vazio: payload.ont_id");
  }

  return raw as Request;
}
