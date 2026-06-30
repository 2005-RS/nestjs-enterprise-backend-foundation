import { Logger } from '@nestjs/common';
import { bootstrap } from './bootstrap/app-bootstrap';

const logger = new Logger('Bootstrap');

bootstrap().catch((error: unknown) => {
  if (error instanceof Error) {
    logger.error('Application failed to start', error.stack);
  } else {
    logger.error('Application failed to start');
  }

  process.exit(1);
});

