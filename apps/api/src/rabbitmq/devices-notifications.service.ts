import { Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { ChannelModel, ConfirmChannel, ConsumeMessage, connect } from 'amqplib';
import { Server } from 'socket.io';
import { OltNotificationDto } from './dtos/olt-notification.dto';

@WebSocketGateway({
  namespace: 'notifications',
})
export class DevicesNotificationsService implements OnModuleInit {
  private readonly logger = new Logger(DevicesNotificationsService.name);
  private connection: ChannelModel;
  private channel: ConfirmChannel;

  @WebSocketServer()
  private server: Server;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    await this.oltsNotifications();
  }

  private async oltsNotifications() {
    const rabbitUrl = this.configService.getOrThrow<string>('RABBITMQ_URL');
    this.connection = await connect(rabbitUrl);
    this.channel = await this.connection.createConfirmChannel();

    await this.channel.consume(
      'olts-notifications',
      (msg: ConsumeMessage | null) => {
        if (!msg) return;

        try {
          const notification: OltNotificationDto = JSON.parse(
            msg.content.toString(),
          );
          this.server.emit(notification.task_id, notification);
          this.channel.ack(msg);
          this.logger.log("'olts-notifications' emitted");
        } catch (err) {
          this.logger.error('Falha ao processar mensagem de notificação', err);
          this.channel.nack(msg, false, false);
        }
      },
    );

    this.logger.debug('Consumindo fila olts-notifications');
  }
}
