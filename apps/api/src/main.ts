import { ConsoleLogger, Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { readEnvironment } from "./environment";
import { configureHttp } from "./http";
import { openApiConfig } from "./openapi";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: new ConsoleLogger({ json: true }) });
  const env = readEnvironment(process.env);
  configureHttp(app);
  app.enableCors({
    origin: env.corsOrigins,
    exposedHeaders: ["x-request-id"],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      enableDebugMessages: !env.production,
      skipNullProperties: false,
      skipMissingProperties: false,
      disableErrorMessages: env.production,
    }),
  );

  app.enableShutdownHooks();

  if (env.documentation) {
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith("/docs") || req.path.startsWith("/swagger")) {
        helmet({
          contentSecurityPolicy: {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
              styleSrc: ["'self'", "https:", "'unsafe-inline'"],
              imgSrc: ["'self'", "data:", "https:"],
              fontSrc: ["'self'", "https:", "data:"],
              connectSrc: ["'self'", "https:"],
              objectSrc: ["'none'"],
            },
          },
        })(req, res, next);
      } else {
        helmet()(req, res, next);
      }
    });

    const document = SwaggerModule.createDocument(app, openApiConfig);
    SwaggerModule.setup("swagger", app, document);
    app.use("/docs", apiReference({ content: document, telemetry: false }));
  } else {
    app.use(helmet());
  }

  await app.listen(env.port);
}

bootstrap().catch((error) => {
  Logger.error(error, "Bootstrap");
  process.exitCode = 1;
});
