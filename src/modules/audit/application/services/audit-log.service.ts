import { Injectable } from '@nestjs/common';
import { RequestContextAccessor } from '../../../../common/application/context/request-context-accessor';
import { StructuredLoggerService } from '../../../../common/observability/services/structured-logger.service';
import { AuditLogOutcome } from '../../domain/enums/audit-log-outcome.enum';
import {
  AuditLogRepository,
  CreateAuditLogRepositoryPayload,
} from '../repositories/audit-log.repository';

export interface RecordAuditLogCommand {
  actorUserId?: string | null;
  eventName: string;
  resourceType: string;
  resourceId?: string | null;
  outcome: AuditLogOutcome;
  source?: string | null;
  requestId?: string | null;
  correlationId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown> | null;
  occurredAt?: Date;
}

@Injectable()
export class AuditLogService {
  constructor(
    private readonly auditLogRepository: AuditLogRepository,
    private readonly structuredLogger: StructuredLoggerService,
    private readonly requestContextAccessor: RequestContextAccessor,
  ) {}

  async record(command: RecordAuditLogCommand): Promise<void> {
    await this.auditLogRepository.create(
      this.toRepositoryPayload(command),
    );
  }

  async recordBestEffort(command: RecordAuditLogCommand): Promise<void> {
    try {
      await this.record(command);
    } catch (error) {
      this.structuredLogger.warnWithMetadata(
        'audit_log_persist_failed',
        {
          eventName: command.eventName,
          resourceType: command.resourceType,
          source: command.source ?? null,
          error:
            error instanceof Error
              ? error.message
              : 'unknown_audit_persistence_error',
        },
        AuditLogService.name,
      );
    }
  }

  private toRepositoryPayload(
    command: RecordAuditLogCommand,
  ): CreateAuditLogRepositoryPayload {
    const currentRequestContext = this.requestContextAccessor.getCurrent();

    return {
      actorUserId:
        command.actorUserId ?? currentRequestContext?.actorUserId ?? null,
      eventName: command.eventName,
      resourceType: command.resourceType,
      resourceId: command.resourceId ?? null,
      outcome: command.outcome,
      source: command.source ?? null,
      requestId:
        command.requestId ?? currentRequestContext?.requestId ?? null,
      correlationId:
        command.correlationId ??
        currentRequestContext?.correlationId ??
        null,
      ipAddress: command.ipAddress ?? currentRequestContext?.ip ?? null,
      userAgent:
        command.userAgent ?? currentRequestContext?.userAgent ?? null,
      metadata: command.metadata ?? null,
      occurredAt: command.occurredAt ?? new Date(),
    };
  }
}
