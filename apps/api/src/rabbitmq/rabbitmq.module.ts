import { Module } from "@nestjs/common";
import { RabbitmqService } from "./rabbitmq.service";

@Module({
  imports: [],
  controllers: [],
  providers: [RabbitmqService],
  exports: [RabbitmqService],
})
export class RabbitmqModule {}
