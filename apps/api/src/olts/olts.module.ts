import { Module } from "@nestjs/common";
import { RabbitmqModule } from "../rabbitmq/rabbitmq.module";
import { OltsController } from "./olts.controller";
import { OltsService } from "./olts.service";

@Module({
  imports: [RabbitmqModule],
  controllers: [OltsController],
  providers: [OltsService],
  exports: [],
})
export class OltsModule {}
