import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

interface SwaggerSetupOptions {
  path: string;
  title: string;
}

export function setupSwagger(
  app: INestApplication,
  options: SwaggerSetupOptions,
): void {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle(options.title)
      .setDescription(
        'Phase 1 foundation for a domain-oriented modular monolith backend.',
      )
      .setVersion('1.0.0')
      .build(),
  );

  SwaggerModule.setup(options.path, app, document);
}

