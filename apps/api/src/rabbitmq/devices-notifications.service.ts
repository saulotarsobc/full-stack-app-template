import { Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { OltsQueues, safeParseNotification } from "@syntor-isp/common";
import { ChannelModel, ConfirmChannel, ConsumeMessage, connect } from "amqplib";
import { Server } from "socket.io";

@WebSocketGateway({
  namespace: "notifications",
  cors: {
    origin: true,
    credentials: true,
  },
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
    const rabbitUrl = this.configService.getOrThrow<string>("RABBITMQ_URL");
    this.connection = await connect(rabbitUrl);
    this.channel = await this.connection.createConfirmChannel();

    await this.channel.consume(OltsQueues.Notifications, (msg: ConsumeMessage | null) => {
      if (!msg) return;

      const parsed = safeParseNotification(msg.content);
      if (!parsed.ok) {
        // Notificação fora do contrato — descarta (ack) e loga; não reemite lixo.
        this.logger.error(`Notificação inválida descartada: ${parsed.error}`);
        this.channel.ack(msg);
        return;
      }

      const notification = parsed.value;
      this.server.emit(notification.task_id, notification);
      this.channel.ack(msg);
      this.logger.log(`'olts-notifications' emitted (task=${notification.task_id})`);
    });

    this.logger.debug("Consumindo fila olts-notifications");
  }
}
