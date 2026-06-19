import { Module } from "@nestjs/common";
import { RabbitmqModule } from "../rabbitmq/rabbitmq.module";
import { DeviceProfileService } from "./device-profile.service";
import { OltsController } from "./olts.controller";
import { OltsService } from "./olts.service";

@Module({
  imports: [RabbitmqModule],
  controllers: [OltsController],
  providers: [OltsService, DeviceProfileService],
  exports: [],
})
export class OltsModule {}
