import { MessageEnvelope, MessageEnvelopeSchema, OLTS_EXCHANGE, OltsRoutingKeys } from "@syntor-isp/common";
import { HttpException, HttpStatus, Injectable, Logger, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ChannelModel, ConfirmChannel, Options, connect } from "amqplib";
import { BrasDisconnectDto } from "./dtos/brass-disconnect.dto";

// Mapeia o tipo de tarefa para a routing key canônica (fonte: @syntor-isp/common).
const OLT_TASK_ROUTING: Record<MessageEnvelope["task_type"], string> = {
  provision: OltsRoutingKeys.Provision,
  deprovision: OltsRoutingKeys.Deprovision,
  reboot: OltsRoutingKeys.Reboot,
};

@Injectable()
export class RabbitmqService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RabbitmqService.name);
  private connection: ChannelModel;
  private channel: ConfirmChannel;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const rabbitUrl = this.configService.getOrThrow<string>("RABBITMQ_URL");
    this.connection = await connect(rabbitUrl);
    this.channel = await this.connection.createConfirmChannel();
  }

  async onApplicationShutdown() {
    await this.channel?.close();
    await this.connection?.close();
  }

  /**
   * Publica um envelope de tarefa OLT na exchange `olts`.
   * Valida o contrato (schema compartilhado) ANTES de ir para a fila — uma
   * mensagem inválida nunca é publicada, eliminando o drift na origem.
   */
  async publishOltTask(envelope: MessageEnvelope): Promise<MessageEnvelope> {
    const valid = MessageEnvelopeSchema.parse(envelope);

    await this.publishToExchange({
      exchange: OLTS_EXCHANGE,
      routingKey: OLT_TASK_ROUTING[valid.task_type],
      content: Buffer.from(JSON.stringify(valid)),
    });

    return valid;
  }

  // BRAS permanece como placeholder (worker-bras ainda não existe).
  async disconnect(data: BrasDisconnectDto): Promise<BrasDisconnectDto> {
    const envelope = new BrasDisconnectDto(data.task_id, data.payload);

    await this.publishToExchange({
      exchange: "bras",
      routingKey: "bras.disconnect",
      content: Buffer.from(JSON.stringify(envelope)),
    });

    return envelope;
  }

  private async publishToExchange(data: {
    exchange: string;
    routingKey: string;
    content: Buffer;
    options?: Options.Publish;
  }) {
    return new Promise<void>((resolve, reject) => {
      this.channel.publish(data.exchange, data.routingKey, data.content, data.options, (err: Error | null) => {
        if (err) {
          this.logger.error(`Erro ao publicar mensagem: ${err.message}`);
          reject(err);
        } else {
          resolve();
        }
      });
    })
      .then(() => {
        this.logger.log(`Mensagem publicada com sucesso. Exchange: ${data.exchange}, Routing Key: ${data.routingKey}`);

        return;
      })
      .catch((err: Error) => {
        this.logger.error(
          `Falha ao publicar mensagem. Exchange: ${data.exchange}, Routing Key: ${data.routingKey}, Error: ${err.message}`,
        );

        return new HttpException("Erro ao processar a solicitação", HttpStatus.INTERNAL_SERVER_ERROR);
      });
  }
}
