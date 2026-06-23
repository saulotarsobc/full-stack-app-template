import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

const logger = new Logger("worker-olts-sync");

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.init();
}

bootstrap()
  .then(() => {
    logger.log("Application started");
  })
  .catch(() => {
    logger.error("Application failed to start");
  });
