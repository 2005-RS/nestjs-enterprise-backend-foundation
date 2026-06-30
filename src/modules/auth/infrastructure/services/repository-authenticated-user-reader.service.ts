import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { PermissionEntity } from '../../../permissions/infrastructure/persistence/entities/permission.entity';
import { RoleEntity } from '../../../roles/infrastructure/persistence/entities/role.entity';
import { RolePermissionEntity } from '../../../roles/infrastructure/persistence/entities/role-permission.entity';
import { UserEntity } from '../../../users/infrastructure/persistence/entities/user.entity';
import { UserRoleEntity } from '../../../users/infrastructure/persistence/entities/user-role.entity';
import { AuthenticatedUserReader } from '../../application/services/authenticated-user-reader.service';

@Injectable()
export class RepositoryAuthenticatedUserReader extends AuthenticatedUserReader {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepository: Repository<UserRoleEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>,
    @InjectRepository(PermissionEntity)
    private readonly permissionRepository: Repository<PermissionEntity>,
  ) {
    super();
  }

  async findByUserId(userId: string): Promise<AuthenticatedUser | null> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    const userRoles = await this.userRoleRepository.find({
      select: {
        roleId: true,
      },
      where: {
        userId: user.id,
      },
    });
    const roleIds = [...new Set(userRoles.map((userRole) => userRole.roleId))];
    const roleCodes =
      roleIds.length === 0
        ? []
        : (
            await this.roleRepository.find({
              select: {
                code: true,
              },
              where: {
                id: In(roleIds),
              },
            })
          )
            .map((role) => role.code)
            .sort();
    const rolePermissions =
      roleIds.length === 0
        ? []
        : await this.rolePermissionRepository.find({
            select: {
              permissionId: true,
            },
            where: {
              roleId: In(roleIds),
            },
          });
    const permissionIds = [
      ...new Set(
        rolePermissions.map((rolePermission) => rolePermission.permissionId),
      ),
    ];
    const permissionCodes =
      permissionIds.length === 0
        ? []
        : (
            await this.permissionRepository.find({
              select: {
                code: true,
              },
              where: {
                id: In(permissionIds),
              },
            })
          )
            .map((permission) => permission.code)
            .sort();

    return {
      id: user.id,
      email: user.email,
      status: user.status,
      tokenVersion: user.tokenVersion,
      roles: roleCodes,
      permissions: permissionCodes,
    };
  }
}
