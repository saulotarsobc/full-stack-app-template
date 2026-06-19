class Payload {
  bras_id: string;
  client_id: string;
}

export class BrasDisconnectDto {
  task_id: string;
  payload: Payload;

  constructor(task_id: string, payload: Payload) {
    this.task_id = task_id;
    this.payload = payload;
  }
}
