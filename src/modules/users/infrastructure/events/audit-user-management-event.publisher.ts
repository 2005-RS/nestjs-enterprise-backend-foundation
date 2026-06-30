import { Injectable } from '@nestjs/common';
import { AuditLogService } from '../../../audit/application/services/audit-log.service';
import { AuditLogOutcome } from '../../../audit/domain/enums/audit-log-outcome.enum';
import { UserManagementEvent } from '../../application/events/user-management-event.interface';
import { UserManagementEventPublisher } from '../../application/events/user-management-event.publisher';

@Injectable()
export class AuditUserManagementEventPublisher
  extends UserManagementEventPublisher
{
  constructor(private readonly auditLogService: AuditLogService) {
    super();
  }

  async publish(event: UserManagementEvent): Promise<void> {
    switch (event.type) {
      case 'user.created':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.create',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            email: event.email,
            status: event.status,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'user.activated':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.activate',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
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
      case 'user.deactivated':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.deactivate',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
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
      case 'user.soft_deleted':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.soft_delete',
          resourceType: 'user',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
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
      case 'user.role_assigned':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.assign_role',
          resourceType: 'user_role',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            roleId: event.roleId,
            roleCode: event.roleCode,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'user.role_removed':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'users.remove_role',
          resourceType: 'user_role',
          resourceId: event.userId,
          outcome: AuditLogOutcome.Success,
          source: 'users.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            roleId: event.roleId,
            roleCode: event.roleCode,
          },
          occurredAt: event.occurredAt,
        });
        return;
    }
  }
}
