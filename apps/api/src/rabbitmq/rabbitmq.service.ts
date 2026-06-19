import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, type Channel, type ChannelModel } from 'amqplib';

const EXCHANGE = 'olts';

@Injectable()
export class RabbitmqService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitmqService.name);
  private conn!: ChannelModel;
  private ch!: Channel;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const url = this.config.getOrThrow<string>('RABBITMQ_URL');
    this.conn = await connect(url);
    this.ch = await this.conn.createChannel();
    await this.ch.assertExchange(EXCHANGE, 'topic', { durable: true });
    this.logger.log('Conectado ao RabbitMQ');
  }

  async onModuleDestroy() {
    await this.ch?.close();
    await this.conn?.close();
  }

  publish(routingKey: string, payload: unknown): void {
    const content = Buffer.from(JSON.stringify(payload));
    this.ch.publish(EXCHANGE, routingKey, content, { persistent: true });
  }
}
