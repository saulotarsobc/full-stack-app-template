import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { BrasModule } from "./bras/bras.module";
import { OltsModule } from "./olts/olts.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RabbitmqModule } from "./rabbitmq/rabbitmq.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    RabbitmqModule,
    OltsModule,
    BrasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
