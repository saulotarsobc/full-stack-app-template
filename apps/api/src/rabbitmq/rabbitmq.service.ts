import { Exchanges } from '@/rabbitmq/types/exchanges.type';
import { RoutingKeys } from '@/rabbitmq/types/routing-keys.type';
import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChannelModel, ConfirmChannel, Options, connect } from 'amqplib';
import { BrasDisconnectDto } from './dtos/brass-disconnect.dto';
import { OltDeprovisionDto } from './dtos/olt-deprovision.dto';
import { OltProvisionDto } from './dtos/olt-provision.dto';
import { OltRebootDto } from './dtos/olt-reboot.dto';

@Injectable()
export class RabbitmqService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RabbitmqService.name);
  private connection: ChannelModel;
  private channel: ConfirmChannel;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const rabbitUrl = this.configService.getOrThrow<string>('RABBITMQ_URL');
    this.connection = await connect(rabbitUrl);
    this.channel = await this.connection.createConfirmChannel();
  }

  async onApplicationShutdown() {
    await this.channel?.close();
    await this.connection?.close();
  }

  async provision(data: OltProvisionDto): Promise<OltProvisionDto> {
    // Gerar envelope com payload
    const envelope = new OltProvisionDto(
      data.task_id,
      data.payload.olt_id,
      data.payload.ont_id,
    );

    // Publicar mensagem na exchange
    await this.publishToExchange({
      exchange: 'olts',
      routingKey: 'olts.provision',
      content: Buffer.from(JSON.stringify(envelope)),
    });

    return envelope;
  }

  async deprovision(data: OltDeprovisionDto): Promise<OltDeprovisionDto> {
    // Gerar envelope com payload
    const envelope = new OltDeprovisionDto(
      data.task_id,
      data.payload.olt_id,
      data.payload.ont_id,
    );

    // Publicar mensagem na exchange
    await this.publishToExchange({
      exchange: 'olts',
      routingKey: 'olts.deprovision',
      content: Buffer.from(JSON.stringify(envelope)),
    });

    return envelope;
  }

  async disconnect(data: BrasDisconnectDto): Promise<BrasDisconnectDto> {
    // Gerar envelope com payload
    const envelope = new BrasDisconnectDto(data.task_id, data.payload);

    // Publicar mensagem na exchange
    await this.publishToExchange({
      exchange: 'bras',
      routingKey: 'bras.disconnect',
      content: Buffer.from(JSON.stringify(envelope)),
    });

    return envelope;
  }

  async reboot(data: OltRebootDto): Promise<OltRebootDto> {
    // Gerar envelope com payload
    const envelope = new OltRebootDto(
      data.task_id,
      data.payload.olt_id,
      data.payload.ont_id,
    );

    // Publicar mensagem na exchange
    await this.publishToExchange({
      exchange: 'olts',
      routingKey: 'olts.reboot',
      content: Buffer.from(JSON.stringify(envelope)),
    });

    return envelope;
  }

  private async publishToExchange(data: {
    exchange: Exchanges;
    routingKey: RoutingKeys;
    content: Buffer;
    options?: Options.Publish;
  }) {
    return new Promise<void>((resolve, reject) => {
      this.channel.publish(
        data.exchange,
        data.routingKey,
        data.content,
        data.options,
        (err: Error | null) => {
          if (err) {
            this.logger.error(`Erro ao publicar mensagem: ${err.message}`);
            reject(err);
          } else {
            resolve();
          }
        },
      );
    })
      .then(() => {
        this.logger.log(
          `Mensagem publicada com sucesso. Exchange: ${data.exchange}, Routing Key: ${data.routingKey}`,
        );

        return;
      })
      .catch((err: Error) => {
        this.logger.error(
          `Falha ao publicar mensagem. Exchange: ${data.exchange}, Routing Key: ${data.routingKey}, Error: ${err.message}`,
        );

        return new HttpException(
          'Erro ao processar a solicitação',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      });
  }
}
