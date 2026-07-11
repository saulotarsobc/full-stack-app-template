import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

const logger = new Logger("ApiBootstrap");
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS — permite o front consumir a API (mesmo domínio ou não)
  app.enableCors({
    origin: CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true,
  });

  // Class Transform/Validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Swagger Config
  const config = new DocumentBuilder().setTitle("Syntor ISP").setVersion("0.0.1").build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("docs", app, documentFactory);

  // Start App
  const configService = app.get(ConfigService);
  await app.listen(configService.get("PORT", 3000));
}

bootstrap()
  .then(() => {
    logger.debug("API is running...");
  })
  .catch((error) => {
    logger.error("Error starting API:", error);
    process.exit(1);
  });
