import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { AppModule } from "../../../apps/api/src/app.module";
import { version } from "../package.json";

process.loadEnvFile(resolve(__dirname, "../../../apps/api/.env"));

async function generateOpenApi() {
  const app = await NestFactory.create(AppModule, { logger: false });

  const config = new DocumentBuilder()
    .setTitle("NestJS API")
    .setDescription("Projeto de exemplo utilizando NestJS com Scalar para documentação.")
    .setVersion(version)
    .addSecurity("JWT", {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      description: "Token JWT",
    })
    .setContact("Saulo Costa", "https://example.com/support", "saulotarsobc@gmail.com")
    .build();

  const document = SwaggerModule.createDocument(app, config);

  writeFileSync("openapi.json", JSON.stringify(document, null, 2));
  console.log(">>> openapi.json generated");

  await app.close();
}

generateOpenApi().catch((err) => {
  console.error(err);
  process.exit(1);
});
