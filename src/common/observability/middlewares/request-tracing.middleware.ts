import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import {
  CORRELATION_ID_HEADER,
  REQUEST_ID_HEADER,
} from '../constants/request-tracing.constants';
import { RequestTracingContext } from '../interfaces/request-tracing-context.interface';
import {
  readCorrelationId,
  readRequestId,
} from '../utils/request-metadata.util';

@Injectable()
export class RequestTracingMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const requestId = readRequestId(request) ?? randomUUID();
    const correlationId = readCorrelationId(request) ?? requestId;

    request.headers[REQUEST_ID_HEADER] = requestId;
    request.headers[CORRELATION_ID_HEADER] = correlationId;
    response.setHeader(REQUEST_ID_HEADER, requestId);
    response.setHeader(CORRELATION_ID_HEADER, correlationId);
    response.locals.requestTracingContext = {
      requestId,
      correlationId,
      startedAt: Date.now(),
    } satisfies RequestTracingContext;

    next();
  }
}
