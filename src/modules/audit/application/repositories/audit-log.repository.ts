import { AuditLogOutcome } from '../../domain/enums/audit-log-outcome.enum';

export interface CreateAuditLogRepositoryPayload {
  actorUserId: string | null;
  eventName: string;
  resourceType: string;
  resourceId: string | null;
  outcome: AuditLogOutcome;
  source: string | null;
  requestId: string | null;
  correlationId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  occurredAt: Date;
}

export abstract class AuditLogRepository {
  abstract create(
    payload: CreateAuditLogRepositoryPayload,
  ): Promise<void>;
}
