import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import { version } from "../package.json";
import { AppModule } from "./app.module";

const logger = new Logger("Bootstrap");
const PORT = process.env.PORT ?? 3001;
const NODE_ENV = process.env.NODE_ENV || "development";
const ENABLE_DOCUMENTATION = process.env.ENABLE_DOCUMENTATION === "true";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: NODE_ENV === "development" ? ["log", "error", "warn", "debug", "verbose"] : ["log", "error", "warn"],
  });

  const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
    : NODE_ENV === "production"
      ? ((): never => {
          throw new Error("CORS_ORIGINS env variable is required in production");
        })()
      : ["http://localhost:4001"];

  app.enableCors({
    origin: corsOrigins,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      enableDebugMessages: NODE_ENV !== "production",
      skipNullProperties: false,
      skipMissingProperties: false,
      disableErrorMessages: NODE_ENV === "production",
    }),
  );

  app.enableShutdownHooks();

  if (ENABLE_DOCUMENTATION) {
    logger.log("Setting up Swagger documentation...");

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith("/docs")) {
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

    const config = new DocumentBuilder()
      .setTitle("Scalar NestJS API")
      .setDescription("Projeto de exemplo utilizando NestJS com Scalar para documentação")
      .setVersion(version)
      .addSecurity("JWT", {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Token JWT",
      })
      .setContact("Saulo Costa", "https://github.com/saulotarsobc", "saulotarsobc@gmail.com")
      .build();

    // Swagger
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("swagger", app, document);

    // Scalar
    app.use(
      "/docs",
      apiReference({
        sources: [
          {
            title: "Scalar NestJS API",
            content: document,
          },
        ],
        layout: "modern",
        expandAllResponses: false,
        expandAllModelSections: false,
        defaultOpenAllTags: false,
        hideModels: true,
        theme: "bluePlanet",
        hideClientButton: false,
        showSidebar: true,
        operationTitleSource: "summary",
        persistAuth: true,
        telemetry: true,
        isEditable: true,
        documentDownloadType: "both",
        hideTestRequestButton: false,
        hideSearch: false,
        showOperationId: true,
        hideDarkModeToggle: false,
        withDefaultFonts: true,
        orderSchemaPropertiesBy: "preserve",
        orderRequiredPropertiesFirst: true,
        _integration: "nestjs",
        authentication: {
          securitySchemes: {
            JWT: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
          },
        },
      }),
    );
  }

  // Trust X-Forwarded-For header when running behind a reverse proxy (e.g. Nginx/k8s ingress)
  // app.getHttpAdapter().getInstance().set("trust proxy", 1);

  await app.listen(PORT);
}

bootstrap()
  .then(() => {
    logger.log("=".repeat(60));
    logger.log("API started successfully!");
    logger.log(`API running at: http://localhost:${PORT}`);
    logger.log(`Environment: ${NODE_ENV}`);

    if (ENABLE_DOCUMENTATION) {
      logger.log(`Scalar docs available at: http://localhost:${PORT}/docs`);
      logger.log(`Swagger UI available at: http://localhost:${PORT}/swagger`);
    }

    logger.log("=".repeat(60));
  })
  .catch((err) => {
    logger.error("=".repeat(60));
    logger.error("Failed to start API!");
    logger.error(`Error`);
    logger.error(err);
    logger.error("=".repeat(60));
  });
