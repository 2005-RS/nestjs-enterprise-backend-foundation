import { ContextualApplicationEvent } from '../../../../common/application/events/application-event.interface';

interface BaseRoleManagementEvent {
  roleId: string;
  roleCode: string;
  permissionId: string;
  permissionCode: string;
}

export interface RolePermissionAssignedEvent
  extends BaseRoleManagementEvent,
    ContextualApplicationEvent<'role.permission_assigned'> {
  type: 'role.permission_assigned';
}

export interface RolePermissionRemovedEvent
  extends BaseRoleManagementEvent,
    ContextualApplicationEvent<'role.permission_removed'> {
  type: 'role.permission_removed';
}

export type RoleManagementEvent =
  | RolePermissionAssignedEvent
  | RolePermissionRemovedEvent;
