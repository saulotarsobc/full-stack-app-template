export type OltNotificationType =
  | 'in_progress'
  | 'success'
  | 'error'
  | 'info'
  | 'warning';

export type OltNotificationTaskType = 'provision' | 'deprovision' | 'reboot';

export class OltNotificationDto {
  task_id: string;
  task_type: OltNotificationTaskType;
  msg: string;
  type: OltNotificationType;
  log: string;
}
