import { Injectable } from '@nestjs/common';
import { AuditLogService } from '../../../audit/application/services/audit-log.service';
import { AuditLogOutcome } from '../../../audit/domain/enums/audit-log-outcome.enum';
import { RoleManagementEvent } from '../../application/events/role-management-event.interface';
import { RoleManagementEventPublisher } from '../../application/events/role-management-event.publisher';

@Injectable()
export class AuditRoleManagementEventPublisher
  extends RoleManagementEventPublisher
{
  constructor(private readonly auditLogService: AuditLogService) {
    super();
  }

  async publish(event: RoleManagementEvent): Promise<void> {
    switch (event.type) {
      case 'role.permission_assigned':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'roles.assign_permission',
          resourceType: 'role_permission',
          resourceId: event.roleId,
          outcome: AuditLogOutcome.Success,
          source: 'roles.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            roleCode: event.roleCode,
            permissionId: event.permissionId,
            permissionCode: event.permissionCode,
          },
          occurredAt: event.occurredAt,
        });
        return;
      case 'role.permission_removed':
        await this.auditLogService.recordBestEffort({
          actorUserId: event.context.actorUserId,
          eventName: 'roles.remove_permission',
          resourceType: 'role_permission',
          resourceId: event.roleId,
          outcome: AuditLogOutcome.Success,
          source: 'roles.application',
          requestId: event.context.requestId,
          correlationId: event.context.correlationId,
          ipAddress: event.context.ip,
          userAgent: event.context.userAgent,
          metadata: {
            roleCode: event.roleCode,
            permissionId: event.permissionId,
            permissionCode: event.permissionCode,
          },
          occurredAt: event.occurredAt,
        });
        return;
    }
  }
}
