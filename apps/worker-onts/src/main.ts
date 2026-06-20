import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

const logger = new Logger("Bootstrap");

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.init();
}
bootstrap()
  .then(() => {
    logger.log("`@syntor/isp-worker-onts` iniciado");
  })
  .catch(() => {
    logger.error("Falha ao iniciar `@syntor/isp-worker-onts`");
  });
