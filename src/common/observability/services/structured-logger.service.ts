import { Injectable, LoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RequestContextAccessor } from '../../application/context/request-context-accessor';
import { AppConfig } from '../../../config/app.config';
import { HttpRequestLogEntry } from '../interfaces/http-request-log-entry.interface';

type StructuredLogLevel = 'error' | 'warn' | 'log' | 'debug' | 'verbose';

const LOG_LEVEL_PRIORITY: Record<StructuredLogLevel, number> = {
  error: 0,
  warn: 1,
  log: 2,
  debug: 3,
  verbose: 4,
};

@Injectable()
export class StructuredLoggerService implements LoggerService {
  private readonly appName: string;
  private readonly environment: string;
  private readonly minimumLevel: StructuredLogLevel;

  constructor(
    configService: ConfigService,
    private readonly requestContextAccessor: RequestContextAccessor,
  ) {
    const app = configService.getOrThrow<AppConfig>('app');

    this.appName = app.name;
    this.environment = app.env;
    this.minimumLevel = app.logging.level;
  }

  log(message: unknown, context?: string): void {
    this.write('log', this.normalizeMessage(message), context);
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    const { context, stack } =
      this.extractErrorContext(optionalParams);

    this.write('error', this.normalizeMessage(message), context, {
      ...(stack ? { stack } : {}),
    });
  }

  warn(message: unknown, context?: string): void {
    this.write('warn', this.normalizeMessage(message), context);
  }

  debug(message: unknown, context?: string): void {
    this.write('debug', this.normalizeMessage(message), context);
  }

  verbose(message: unknown, context?: string): void {
    this.write('verbose', this.normalizeMessage(message), context);
  }

  logHttpRequest(entry: HttpRequestLogEntry): void {
    this.write('log', 'http_request_completed', 'HttpLoggingInterceptor', {
      requestId: entry.requestId,
      correlationId: entry.correlationId,
      method: entry.method,
      path: entry.path,
      statusCode: entry.statusCode,
      durationMs: entry.durationMs,
      ipAddress: entry.ipAddress,
      userAgent: entry.userAgent,
      actorUserId: entry.actorUserId,
    });
  }

  warnWithMetadata(
    message: string,
    metadata: Record<string, unknown>,
    context = 'Application',
  ): void {
    this.write('warn', message, context, metadata);
  }

  errorWithMetadata(
    message: string,
    metadata: Record<string, unknown>,
    context = 'Application',
  ): void {
    this.write('error', message, context, metadata);
  }

  debugWithMetadata(
    message: string,
    metadata: Record<string, unknown>,
    context = 'Application',
  ): void {
    this.write('debug', message, context, metadata);
  }

  private write(
    level: StructuredLogLevel,
    message: string,
    context?: string,
    metadata?: Record<string, unknown>,
  ): void {
    if (!this.isLevelEnabled(level)) {
      return;
    }

    const payload = {
      timestamp: new Date().toISOString(),
      level,
      service: this.appName,
      environment: this.environment,
      message,
      ...(context ? { context } : {}),
      ...this.mergeRequestContextMetadata(metadata),
    };
    const serializedPayload = `${JSON.stringify(payload)}\n`;

    if (level === 'error') {
      process.stderr.write(serializedPayload);
      return;
    }

    process.stdout.write(serializedPayload);
  }

  private isLevelEnabled(level: StructuredLogLevel): boolean {
    return (
      LOG_LEVEL_PRIORITY[level] <= LOG_LEVEL_PRIORITY[this.minimumLevel]
    );
  }

  private normalizeMessage(message: unknown): string {
    if (typeof message === 'string') {
      return message;
    }

    if (message instanceof Error) {
      return message.message;
    }

    return JSON.stringify(message);
  }

  private extractErrorContext(
    optionalParams: unknown[],
  ): { context?: string; stack?: string } {
    if (optionalParams.length === 0) {
      return {};
    }

    if (optionalParams.length === 1) {
      const [singleParam] = optionalParams;

      if (typeof singleParam === 'string' && singleParam.includes('\n')) {
        return { stack: singleParam };
      }

      return typeof singleParam === 'string'
        ? { context: singleParam }
        : {};
    }

    const [stack, context] = optionalParams;

    return {
      stack: typeof stack === 'string' ? stack : undefined,
      context: typeof context === 'string' ? context : undefined,
    };
  }

  private mergeRequestContextMetadata(
    metadata?: Record<string, unknown>,
  ): Record<string, unknown> {
    const currentRequestContext = this.requestContextAccessor.getCurrent();

    if (!currentRequestContext) {
      return metadata ?? {};
    }

    return {
      requestId:
        metadata?.requestId ?? currentRequestContext.requestId ?? null,
      correlationId:
        metadata?.correlationId ??
        currentRequestContext.correlationId ??
        null,
      actorUserId:
        metadata?.actorUserId ?? currentRequestContext.actorUserId ?? null,
      ...(metadata ?? {}),
    };
  }
}
