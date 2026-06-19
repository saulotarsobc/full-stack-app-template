import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { RabbitmqService } from "../rabbitmq/rabbitmq.service";
import { BrasDisconnectResponseDto } from "./dtos/bras-disconnect-response.dto";
import { BrasDisconnectDto } from "./dtos/bras-disconnect.dto";

@Injectable()
export class BrasService {
  private readonly logger = new Logger(BrasService.name);
  constructor(private readonly rabbitmqService: RabbitmqService) {}

  async disconnect(data: BrasDisconnectDto): Promise<BrasDisconnectResponseDto> {
    this.logger.log(`Iniciando desconexão. BRAS:${data.bras_id}. Cliente:${data.client_id}`);

    const response = await this.rabbitmqService.disconnect({
      task_id: randomUUID(),
      payload: {
        bras_id: data.bras_id,
        client_id: data.client_id,
      },
    });

    return { task_id: response.task_id };
  }
}
