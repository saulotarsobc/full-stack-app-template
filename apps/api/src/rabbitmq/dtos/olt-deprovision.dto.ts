class Payload {
  olt_id: string;
  ont_id: string;
}

export class OltDeprovisionDto {
  task_id: string;
  payload: Payload;

  constructor(task_id: string, olt_id: string, ont_id: string) {
    this.task_id = task_id;
    this.payload = {
      olt_id,
      ont_id,
    };
  }
}
