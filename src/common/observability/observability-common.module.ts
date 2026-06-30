import { Module } from '@nestjs/common';
import { NoopRequestContextAccessor } from '../application/context/noop-request-context-accessor';
import { RequestContextAccessor } from '../application/context/request-context-accessor';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HttpLoggingInterceptor } from './interceptors/http-logging.interceptor';
import { StructuredLoggerService } from './services/structured-logger.service';

@Module({
  providers: [
    NoopRequestContextAccessor,
    StructuredLoggerService,
    {
      provide: RequestContextAccessor,
      useExisting: NoopRequestContextAccessor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpLoggingInterceptor,
    },
  ],
  exports: [StructuredLoggerService, RequestContextAccessor],
})
export class ObservabilityCommonModule {}
