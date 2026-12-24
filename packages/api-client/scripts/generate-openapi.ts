import { NestFactory } from "@nestjs/core";
import { SwaggerModule } from "@nestjs/swagger";
import { writeFileSync } from "node:fs";
import { AppModule } from "../../../apps/api/src/app.module";
import { openApiConfig } from "../../../apps/api/src/openapi";

async function generateOpenApi() {
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });

  try {
    const document = SwaggerModule.createDocument(app, openApiConfig);
    writeFileSync("openapi.json", JSON.stringify(document, null, 2));
  } finally {
    await app.close();
  }
}

generateOpenApi().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
