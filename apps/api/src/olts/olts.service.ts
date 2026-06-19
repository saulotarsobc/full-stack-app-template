import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { OltsDeprovisionDto } from 'src/olts/dtos/olts-deprovision.dto';
import { OltsProvisionDto } from 'src/olts/dtos/olts-provision.dto';
import { RabbitmqService } from '../rabbitmq/rabbitmq.service';
import { OltsDeprovisionReponseDto } from './dtos/olts-deprovision-response.dto';
import { OltsProvisionReponseDto } from './dtos/olts-provision-response.dto';
import { OltsRebootResponseDto } from './dtos/olts-reboot-reponse.dto';
import { OltsRebootDto } from './dtos/olts-reboot.dto';

@Injectable()
export class OltsService {
  private readonly logger = new Logger(OltsService.name);
  constructor(private readonly rabbitmqService: RabbitmqService) {}

  async provision(data: OltsProvisionDto): Promise<OltsProvisionReponseDto> {
    this.logger.log(
      `Iniciando provisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`,
    );

    const response = await this.rabbitmqService.provision({
      task_id: randomUUID(),
      payload: {
        olt_id: data.olt_id,
        ont_id: data.ont_id,
      },
    });

    return { task_id: response.task_id };
  }

  async deprovision(
    data: OltsDeprovisionDto,
  ): Promise<OltsDeprovisionReponseDto> {
    this.logger.log(
      `Iniciando desprovisionamento. OLT:${data.olt_id}. ONT:${data.ont_id}`,
    );

    const response = await this.rabbitmqService.deprovision({
      task_id: randomUUID(),
      payload: {
        olt_id: data.olt_id,
        ont_id: data.ont_id,
      },
    });

    return { task_id: response.task_id };
  }

  async reboot(data: OltsRebootDto): Promise<OltsRebootResponseDto> {
    this.logger.log(`Iniciando reboot. OLT:${data.olt_id}. ONT:${data.ont_id}`);

    const response = await this.rabbitmqService.reboot({
      task_id: randomUUID(),
      payload: {
        olt_id: data.olt_id,
        ont_id: data.ont_id,
      },
    });

    return { task_id: response.task_id };
  }
}
