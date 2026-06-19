/**
 * Script: generate-openapi.ts
 *
 * Bootstraps a Nest application (without starting the HTTP server),
 * generates the OpenAPI (Swagger) document using @nestjs/swagger and
 * writes it to `openapi.json` at repository root.
 *
 * Notes:
 * - This duplicates the `DocumentBuilder` configuration in `src/main.ts`.
 *   To avoid duplication you may extract the builder into a shared
 *   module/file and import it both here and in `src/main.ts`.
 * - Run with: `npm run generate-openapi` (uses ts-node and tsconfig-paths).
 */

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { writeFileSync } from 'fs';
import { version } from '../package.json';
import { AppModule } from '../src/app.module';

async function generateOpenApi() {
  // Create Nest app instance. Disable logger to keep output clean in CI.
  const app = await NestFactory.create(AppModule, { logger: false });

  // Build OpenAPI config. Keep this in sync with `src/main.ts`.
  const config = new DocumentBuilder()
    .setTitle('Scalar NestJS API')
    .setDescription(
      'Projeto de exemplo utilizando NestJS com Scalar para documentação.',
    )
    .setVersion(version)
    .addSecurity('JWT', {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Token JWT',
    })
    .setContact(
      'Saulo Costa',
      'https://example.com/support',
      'saulotarsobc@gmail.com',
    )
    .build();

  // Generate OpenAPI document from application metadata (controllers, DTOs, etc.).
  const document = SwaggerModule.createDocument(app, config);

  // Write document to disk. This file can be used by docs sites or CI steps.
  writeFileSync('./openapi.json', JSON.stringify(document, null, 2));
  console.log('openapi.json generated');

  // Close the app to release resources before exiting.
  await app.close();
}

generateOpenApi().catch((err) => {
  // Ensure a non-zero exit code on failure for CI.
  console.error(err);
  process.exit(1);
});
