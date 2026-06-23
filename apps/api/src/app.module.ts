import { Module } from "@nestjs/common";
import { PrismaModule } from "@syntor-isp/prisma";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { BrasModule } from "./bras/bras.module";
import { OltsModule } from "./olts/olts.module";
import { RabbitmqModule } from "./rabbitmq/rabbitmq.module";

@Module({
  imports: [
    PrismaModule,
    RabbitmqModule,
    OltsModule,
    BrasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
