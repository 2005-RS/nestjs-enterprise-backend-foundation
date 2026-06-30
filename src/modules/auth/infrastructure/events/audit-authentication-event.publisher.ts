import { Injectable } from '@nestjs/common';
import { AuditLogService } from '../../../audit/application/services/audit-log.service';
import { AuditLogOutcome } from '../../../audit/domain/enums/audit-log-outcome.enum';
import {
  AuthenticationEvent,
} from '../../application/events/authentication-event.interface';
import { AuthenticationEventPublisher } from '../../application/events/authentication-event.publisher';

@Injectable()
export class AuditAuthenticationEventPublisher
  extends AuthenticationEventPublisher
{
  constructor(private readonly auditLogService: AuditLogService) {
    super();
  }

  async publish(event: AuthenticationEvent): Promise<void> {
    switch (event.type) {
      case 'auth.login.succeeded':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.userId,
          eventName: 'auth.login',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'auth.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            email: event.email,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'auth.login.failed':
        await this.auditLogService.recordBestEffort({
          actorUserId: null,
          eventName: 'auth.login',
          resourceType: 'user',
          resourceId: null,
          outcome: AuditLogOutcome.Failure,
          source: 'auth.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            email: event.email,
            reason: event.reason,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'auth.refresh.succeeded':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.userId,
          eventName: 'auth.refresh',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'auth.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            email: event.email,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'auth.refresh.failed':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.userId,
          eventName: 'auth.refresh',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Failure,
          source: 'auth.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            reason: event.reason,
          },
          occurredAt: event.occurredAt,
        });
        return;
    }
  }
}
