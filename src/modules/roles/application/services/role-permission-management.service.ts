import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActorRequestContext } from '../../../../common/application/interfaces/actor-request-context.interface';
import { PermissionRepository } from '../../../permissions/application/repositories/permission.repository';
import { RoleManagementEventPublisher } from '../events/role-management-event.publisher';
import { RolePermissionRepository } from '../repositories/role-permission.repository';
import { RoleRepository } from '../repositories/role.repository';

export interface RoleAssignedPermission {
  id: string;
  code: string;
  name: string;
  description: string | null;
}

@Injectable()
export class RolePermissionManagementService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionRepository: PermissionRepository,
    private readonly rolePermissionRepository: RolePermissionRepository,
    private readonly roleManagementEventPublisher: RoleManagementEventPublisher,
  ) {}

  async assignPermission(
    roleId: string,
    permissionId: string,
    context: ActorRequestContext,
  ): Promise<RoleAssignedPermission> {
    const role = await this.requireRole(roleId);
    const permission = await this.requirePermission(permissionId);
    const existingAssignment =
      await this.rolePermissionRepository.findByRoleIdAndPermissionId(
        role.id,
        permission.id,
      );

    if (existingAssignment) {
      throw new ConflictException(
        'The permission is already assigned to the role.',
      );
    }

    await this.rolePermissionRepository.save({
      roleId: role.id,
      permissionId: permission.id,
    });
    await this.roleManagementEventPublisher.publish({
      type: 'role.permission_assigned',
      roleId: role.id,
      roleCode: role.code,
      permissionId: permission.id,
      permissionCode: permission.code,
      occurredAt: new Date(),
      context,
    });

    return this.toAssignedPermission(permission);
  }

  async removePermission(
    roleId: string,
    permissionId: string,
    context: ActorRequestContext,
  ): Promise<void> {
    const role = await this.requireRole(roleId);
    const permission = await this.requirePermission(permissionId);
    const existingAssignment =
      await this.rolePermissionRepository.findByRoleIdAndPermissionId(
        role.id,
        permission.id,
      );

    if (!existingAssignment) {
      throw new NotFoundException(
        'The permission assignment was not found.',
      );
    }

    await this.rolePermissionRepository.remove(role.id, permission.id);
    await this.roleManagementEventPublisher.publish({
      type: 'role.permission_removed',
      roleId: role.id,
      roleCode: role.code,
      permissionId: permission.id,
      permissionCode: permission.code,
      occurredAt: new Date(),
      context,
    });
  }

  async listPermissions(
    roleId: string,
  ): Promise<RoleAssignedPermission[]> {
    await this.requireRole(roleId);

    const rolePermissions =
      await this.rolePermissionRepository.findByRoleId(roleId);
    const permissionIds = [
      ...new Set(
        rolePermissions.map(
          (rolePermission) => rolePermission.permissionId,
        ),
      ),
    ];
    const permissions =
      await this.permissionRepository.findManyByIds(permissionIds);

    return permissions.map((permission) =>
      this.toAssignedPermission(permission),
    );
  }

  private async requireRole(roleId: string) {
    const role = await this.roleRepository.findById(roleId);

    if (!role) {
      throw new NotFoundException('Role was not found.');
    }

    return role;
  }

  private async requirePermission(permissionId: string) {
    const permission =
      await this.permissionRepository.findById(permissionId);

    if (!permission) {
      throw new NotFoundException('Permission was not found.');
    }

    return permission;
  }

  private toAssignedPermission(permission: {
    id: string;
    code: string;
    name: string;
    description: string | null;
  }): RoleAssignedPermission {
    return {
      id: permission.id,
      code: permission.code,
      name: permission.name,
      description: permission.description,
    };
  }
}
