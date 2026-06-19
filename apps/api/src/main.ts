import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { version } from '../package.json';
import { AppModule } from './app.module';

const logger = new Logger();

async function bootstrap() {
  // Create the NestJS application
  const app = await NestFactory.create(AppModule);

  // Global pipes
  app.useGlobalPipes(new ValidationPipe());

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Syntor ISP API')
    .setDescription('The Syntor ISP API details')
    .setVersion(version)
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, documentFactory);

  // Start the server
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap()
  .then(() => {
    logger.debug('>>> API started...');
  })
  .catch(() => {
    logger.error('>>> API error...');
  });
