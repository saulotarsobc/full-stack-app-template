import {
  DeprovisionEnvelope,
  MESSAGE_SCHEMA_VERSION,
  ProvisionEnvelope,
  RebootEnvelope,
  TaskTypes,
} from "@syntor-isp/common";
import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { OltsDeprovisionDto } from "src/olts/dtos/olts-deprovision.dto";
import { OltsProvisionDto } from "src/olts/dtos/olts-provision.dto";
import { RabbitmqService } from "../rabbitmq/rabbitmq.service";
import { OltsDeprovisionReponseDto } from "./dtos/olts-deprovision-response.dto";
import { OltsProvisionReponseDto } from "./dtos/olts-provision-response.dto";
import { OltsRebootResponseDto } from "./dtos/olts-reboot-reponse.dto";
import { OltsRebootDto } from "./dtos/olts-reboot.dto";
import { DeviceProfileService } from "./device-profile.service";

@Injectable()
export class OltsService {
  private readonly logger = new Logger(OltsService.name);

  constructor(
    private readonly rabbitmqService: RabbitmqService,
    private readonly deviceProfile: DeviceProfileService,
  ) {}

  async provision(data: OltsProvisionDto): Promise<OltsProvisionReponseDto> {
    this.logger.log(`Iniciando provisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const device = await this.deviceProfile.resolve(data.olt_id);

    const envelope: ProvisionEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Provision,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: { ont_id: data.ont_id },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }

  async deprovision(data: OltsDeprovisionDto): Promise<OltsDeprovisionReponseDto> {
    this.logger.log(`Iniciando desprovisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const device = await this.deviceProfile.resolve(data.olt_id);

    const envelope: DeprovisionEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Deprovision,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: { ont_id: data.ont_id },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }

  async reboot(data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    this.logger.log(`Iniciando reboot. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const taskId = randomUUID();
    const device = await this.deviceProfile.resolve(data.olt_id);

    const envelope: RebootEnvelope = {
      v: MESSAGE_SCHEMA_VERSION,
      task_id: taskId,
      idempotency_key: taskId,
      task_type: TaskTypes.Reboot,
      issued_at: new Date().toISOString(),
      trace_id: taskId,
      device,
      payload: { ont_id: data.ont_id },
    };

    const published = await this.rabbitmqService.publishOltTask(envelope);
    return { task_id: published.task_id };
  }
}
