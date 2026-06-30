const cookieParser = require('cookie-parser');

import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { StructuredLoggerService } from '../common/observability/services/structured-logger.service';
import { AppModule } from '../app.module';
import { setupSwagger } from './swagger.bootstrap';

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const structuredLogger = app.get(StructuredLoggerService);
  const appName = configService.getOrThrow<string>('app.name');
  const host = configService.getOrThrow<string>('app.host');
  const port = configService.getOrThrow<number>('app.port');
  const globalPrefix = configService.getOrThrow<string>('app.globalPrefix');
  const swaggerEnabled =
    configService.getOrThrow<boolean>('app.swagger.enabled');
  const swaggerPath = configService.getOrThrow<string>('app.swagger.path');
  const corsEnabled = configService.getOrThrow<boolean>('app.cors.enabled');
  const corsCredentials =
    configService.getOrThrow<boolean>('app.cors.credentials');
  const corsAllowedOrigins =
    configService.getOrThrow<string[]>('app.cors.allowedOrigins');

  app.setGlobalPrefix(globalPrefix);
  app.useLogger(structuredLogger);
  app.flushLogs();
  app.enableShutdownHooks();

  if (corsEnabled) {
    app.enableCors({
      origin: corsAllowedOrigins,
      credentials: corsCredentials,
    });
  }

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (swaggerEnabled) {
    setupSwagger(app, {
      path: swaggerPath,
      title: `${appName} API`,
    });
  }

  await app.listen(port, host);
}
