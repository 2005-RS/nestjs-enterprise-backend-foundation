import { Request, Response } from 'express';
import {
  CORRELATION_ID_HEADER,
  REQUEST_ID_HEADER,
} from '../constants/request-tracing.constants';
import { RequestTracingContext } from '../interfaces/request-tracing-context.interface';

type RequestWithOptionalUser = Request & {
  user?: {
    id?: unknown;
  };
};

export function readRequestHeader(
  request: Request,
  headerName: string,
): string | null {
  const headerValue = request.headers[headerName];

  if (Array.isArray(headerValue)) {
    return headerValue[0] ?? null;
  }

  return headerValue ?? null;
}

export function readRequestId(request: Request): string | null {
  return readRequestHeader(request, REQUEST_ID_HEADER);
}

export function readCorrelationId(request: Request): string | null {
  return readRequestHeader(request, CORRELATION_ID_HEADER);
}

export function readUserAgent(request: Request): string | null {
  return readRequestHeader(request, 'user-agent');
}

export function readIpAddress(request: Request): string | null {
  return request.ip ?? null;
}

export function readActorUserId(request: Request): string | null {
  const actorUserId = (request as RequestWithOptionalUser).user?.id;

  if (typeof actorUserId !== 'string' || actorUserId.trim() === '') {
    return null;
  }

  return actorUserId;
}

export function readRequestTracingContext(
  response: Response,
): RequestTracingContext | null {
  const tracingContext = response.locals.requestTracingContext;

  if (
    !tracingContext ||
    typeof tracingContext.requestId !== 'string' ||
    typeof tracingContext.correlationId !== 'string' ||
    typeof tracingContext.startedAt !== 'number'
  ) {
    return null;
  }

  return tracingContext as RequestTracingContext;
}
