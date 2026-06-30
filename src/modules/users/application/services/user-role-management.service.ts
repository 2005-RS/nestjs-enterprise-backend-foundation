import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActorRequestContext } from '../../../../common/application/interfaces/actor-request-context.interface';
import { RoleRepository } from '../../../roles/application/repositories/role.repository';
import { UserManagementEventPublisher } from '../events/user-management-event.publisher';
import { UserRepository } from '../repositories/user.repository';
import { UserRoleRepository } from '../repositories/user-role.repository';

export interface UserAssignedRole {
  id: string;
  code: string;
  name: string;
  description: string | null;
}

@Injectable()
export class UserRoleManagementService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository,
    private readonly userRoleRepository: UserRoleRepository,
    private readonly userManagementEventPublisher: UserManagementEventPublisher,
  ) {}

  async assignRole(
    userId: string,
    roleId: string,
    context: ActorRequestContext,
  ): Promise<UserAssignedRole> {
    await this.requireUser(userId);
    const role = await this.requireRole(roleId);
    const existingAssignment =
      await this.userRoleRepository.findByUserIdAndRoleId(userId, roleId);

    if (existingAssignment) {
      throw new ConflictException(
        'The role is already assigned to the user.',
      );
    }

    await this.userRoleRepository.save({
      userId,
      roleId,
    });
    await this.userManagementEventPublisher.publish({
      type: 'user.role_assigned',
      userId,
      roleId: role.id,
      roleCode: role.code,
      occurredAt: new Date(),
      context,
    });

    return this.toAssignedRole(role);
  }

  async removeRole(
    userId: string,
    roleId: string,
    context: ActorRequestContext,
  ): Promise<void> {
    await this.requireUser(userId);
    const role = await this.requireRole(roleId);
    const existingAssignment =
      await this.userRoleRepository.findByUserIdAndRoleId(userId, roleId);

    if (!existingAssignment) {
      throw new NotFoundException('The role assignment was not found.');
    }

    await this.userRoleRepository.remove(userId, roleId);
    await this.userManagementEventPublisher.publish({
      type: 'user.role_removed',
      userId,
      roleId: role.id,
      roleCode: role.code,
      occurredAt: new Date(),
      context,
    });
  }

  async listRoles(userId: string): Promise<UserAssignedRole[]> {
    await this.requireUser(userId);

    const userRoles = await this.userRoleRepository.findByUserId(userId);
    const roleIds = [...new Set(userRoles.map((userRole) => userRole.roleId))];
    const roles = await this.roleRepository.findManyByIds(roleIds);

    return roles.map((role) => this.toAssignedRole(role));
  }

  private async requireUser(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User was not found.');
    }
  }

  private async requireRole(roleId: string) {
    const role = await this.roleRepository.findById(roleId);

    if (!role) {
      throw new NotFoundException('Role was not found.');
    }

    return role;
  }

  private toAssignedRole(role: {
    id: string;
    code: string;
    name: string;
    description: string | null;
  }): UserAssignedRole {
    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
    };
  }
}
