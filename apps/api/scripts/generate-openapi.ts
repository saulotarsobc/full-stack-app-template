import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { writeFileSync } from "fs";
import { version } from "../package.json";
import { AppModule } from "../src/app.module";

async function generateOpenApi() {
  const app = await NestFactory.create(AppModule, { logger: false });

  const config = new DocumentBuilder()
    .setTitle("Scalar NestJS API")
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

  writeFileSync("../../packages/api-client/openapi.json", JSON.stringify(document, null, 2));
  console.log("openapi.json generated");

  await app.close();
}

generateOpenApi().catch((err) => {
  console.error(err);
  process.exit(1);
});
