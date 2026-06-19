import { Module } from "@nestjs/common";
import { DevicesNotificationsService } from "./devices-notifications.service";
import { RabbitmqService } from "./rabbitmq.service";

@Module({
  imports: [],
  controllers: [],
  providers: [RabbitmqService, DevicesNotificationsService],
  exports: [RabbitmqService],
})
export class RabbitmqModule {}
