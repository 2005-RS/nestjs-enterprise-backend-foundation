import { ContextualApplicationEvent } from '../../../../common/application/events/application-event.interface';
import { UserStatus } from '../../domain/enums/user-status.enum';

export interface UserCreatedEvent
  extends ContextualApplicationEvent<'user.created'> {
  type: 'user.created';
  userId: string;
  email: string;
  status: UserStatus;
}

export interface UserActivatedEvent
  extends ContextualApplicationEvent<'user.activated'> {
  type: 'user.activated';
  userId: string;
  email: string;
}

export interface UserDeactivatedEvent
  extends ContextualApplicationEvent<'user.deactivated'> {
  type: 'user.deactivated';
  userId: string;
  email: string;
}

export interface UserSoftDeletedEvent
  extends ContextualApplicationEvent<'user.soft_deleted'> {
  type: 'user.soft_deleted';
  userId: string;
  email: string;
}

export interface UserRoleAssignedEvent
  extends ContextualApplicationEvent<'user.role_assigned'> {
  type: 'user.role_assigned';
  userId: string;
  roleId: string;
  roleCode: string;
}

export interface UserRoleRemovedEvent
  extends ContextualApplicationEvent<'user.role_removed'> {
  type: 'user.role_removed';
  userId: string;
  roleId: string;
  roleCode: string;
}

export type UserManagementEvent =
  | UserCreatedEvent
  | UserActivatedEvent
  | UserDeactivatedEvent
  | UserSoftDeletedEvent
  | UserRoleAssignedEvent
  | UserRoleRemovedEvent;
