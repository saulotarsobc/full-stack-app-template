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
