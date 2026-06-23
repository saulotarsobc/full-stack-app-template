import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { PrismaModule } from "@syntor-isp/database";
import { AppService } from "./app.service.js";

@Module({
  imports: [ScheduleModule.forRoot(), PrismaModule],
  controllers: [],
  providers: [AppService],
  exports: [],
})
export class AppModule {}
