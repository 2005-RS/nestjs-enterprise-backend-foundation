import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { Request, Response } from 'express';
import { StructuredLoggerService } from '../services/structured-logger.service';
import {
  readActorUserId,
  readIpAddress,
  readRequestTracingContext,
  readUserAgent,
} from '../utils/request-metadata.util';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  constructor(
    private readonly structuredLogger: StructuredLoggerService,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();
    const response = httpContext.getResponse<Response>();

    return next.handle().pipe(
      finalize(() => {
        const tracingContext = readRequestTracingContext(response);
        const startedAt = tracingContext?.startedAt ?? Date.now();

        this.structuredLogger.logHttpRequest({
          requestId: tracingContext?.requestId ?? null,
          correlationId: tracingContext?.correlationId ?? null,
          method: request.method,
          path: request.originalUrl ?? request.url,
          statusCode: response.statusCode,
          durationMs: Math.max(Date.now() - startedAt, 0),
          ipAddress: readIpAddress(request),
          userAgent: readUserAgent(request),
          actorUserId: readActorUserId(request),
        });
      }),
    );
  }
}
