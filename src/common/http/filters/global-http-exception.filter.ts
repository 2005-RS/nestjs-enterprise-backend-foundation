import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import {
  readCorrelationId,
  readRequestId,
} from '../../observability/utils/request-metadata.util';
import { StructuredLoggerService } from '../../observability/services/structured-logger.service';
import { ApiErrorResponse } from '../interfaces/api-error-response.interface';

type HttpExceptionResponseBody =
  | string
  | {
      message?: string | string[];
      error?: string;
      code?: string;
      details?: unknown;
    };

@Catch()
@Injectable()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly structuredLogger: StructuredLoggerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const normalizedError = this.normalizeException(exception, request);

    if (normalizedError.meta.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logInternalException(exception, request, normalizedError.error.code);
    }

    response.status(normalizedError.meta.statusCode).json(normalizedError);
  }

  private normalizeException(
    exception: unknown,
    request: Request,
  ): ApiErrorResponse {
    if (exception instanceof HttpException) {
      return this.normalizeHttpException(exception, request);
    }

    if (exception instanceof QueryFailedError) {
      return this.normalizeDatabaseException(exception, request);
    }

    return this.buildErrorResponse(
      request,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'internal_server_error',
      'An unexpected error occurred.',
    );
  }

  private normalizeHttpException(
    exception: HttpException,
    request: Request,
  ): ApiErrorResponse {
    const statusCode = exception.getStatus();
    const responseBody = exception.getResponse() as HttpExceptionResponseBody;

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return this.buildErrorResponse(
        request,
        HttpStatus.INTERNAL_SERVER_ERROR,
        'internal_server_error',
        'An unexpected error occurred.',
      );
    }

    if (typeof responseBody === 'string') {
      return this.buildErrorResponse(
        request,
        statusCode,
        this.mapStatusCodeToErrorCode(statusCode),
        responseBody,
      );
    }

    const responseMessage = responseBody?.message;

    if (Array.isArray(responseMessage)) {
      return this.buildErrorResponse(
        request,
        statusCode,
        responseBody.code ?? 'validation_error',
        'Request validation failed.',
        {
          validationErrors: responseMessage,
        },
      );
    }

    const normalizedMessage =
      typeof responseMessage === 'string'
        ? responseMessage
        : this.defaultMessageForStatusCode(statusCode);

    return this.buildErrorResponse(
      request,
      statusCode,
      responseBody?.code ?? this.mapStatusCodeToErrorCode(statusCode),
      normalizedMessage,
      responseBody?.details,
    );
  }

  private normalizeDatabaseException(
    exception: QueryFailedError,
    request: Request,
  ): ApiErrorResponse {
    const databaseErrorCode = (exception as QueryFailedError & {
      driverError?: { code?: string };
    }).driverError?.code;

    if (databaseErrorCode === 'ER_DUP_ENTRY') {
      return this.buildErrorResponse(
        request,
        HttpStatus.CONFLICT,
        'resource_conflict',
        'A resource with the same unique value already exists.',
      );
    }

    if (
      databaseErrorCode === 'ER_NO_REFERENCED_ROW_2' ||
      databaseErrorCode === 'ER_ROW_IS_REFERENCED_2'
    ) {
      return this.buildErrorResponse(
        request,
        HttpStatus.CONFLICT,
        'database_constraint_violation',
        'The requested operation violates a database constraint.',
      );
    }

    return this.buildErrorResponse(
      request,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'database_error',
      'A database error occurred.',
    );
  }

  private buildErrorResponse(
    request: Request,
    statusCode: number,
    code: string,
    message: string,
    details?: unknown,
  ): ApiErrorResponse {
    return {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
      meta: {
        timestamp: new Date().toISOString(),
        path: request.originalUrl ?? request.url,
        method: request.method,
        statusCode,
        requestId: readRequestId(request),
        correlationId: readCorrelationId(request),
      },
    };
  }

  private mapStatusCodeToErrorCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'bad_request';
      case HttpStatus.UNAUTHORIZED:
        return 'unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'forbidden';
      case HttpStatus.NOT_FOUND:
        return 'not_found';
      case HttpStatus.CONFLICT:
        return 'conflict';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'validation_error';
      default:
        return 'request_error';
    }
  }

  private defaultMessageForStatusCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'The request is invalid.';
      case HttpStatus.UNAUTHORIZED:
        return 'Authentication is required to access this resource.';
      case HttpStatus.FORBIDDEN:
        return 'You do not have permission to access this resource.';
      case HttpStatus.NOT_FOUND:
        return 'The requested resource was not found.';
      case HttpStatus.CONFLICT:
        return 'The requested operation could not be completed.';
      default:
        return 'The request could not be processed.';
    }
  }

  private logInternalException(
    exception: unknown,
    request: Request,
    code: string,
  ): void {
    this.structuredLogger.errorWithMetadata(
      'http_request_failed',
      {
        code,
        method: request.method,
        path: request.originalUrl ?? request.url,
        requestId: readRequestId(request),
        correlationId: readCorrelationId(request),
        ...(exception instanceof Error
          ? {
              exceptionName: exception.name,
              exceptionMessage: exception.message,
              stack: exception.stack,
            }
          : {}),
      },
      GlobalHttpExceptionFilter.name,
    );
  }
}
