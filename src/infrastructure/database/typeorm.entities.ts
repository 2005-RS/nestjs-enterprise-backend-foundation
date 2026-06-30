import { AuditLogEntity } from '../../modules/audit/infrastructure/persistence/entities/audit-log.entity';
import { RefreshTokenEntity } from '../../modules/auth/infrastructure/persistence/entities/refresh-token.entity';
import { PermissionEntity } from '../../modules/permissions/infrastructure/persistence/entities/permission.entity';
import { RoleEntity } from '../../modules/roles/infrastructure/persistence/entities/role.entity';
import { RolePermissionEntity } from '../../modules/roles/infrastructure/persistence/entities/role-permission.entity';
import { UserEntity } from '../../modules/users/infrastructure/persistence/entities/user.entity';
import { UserRoleEntity } from '../../modules/users/infrastructure/persistence/entities/user-role.entity';

export const DATABASE_TYPEORM_ENTITIES = [
  UserEntity,
  RoleEntity,
  PermissionEntity,
  UserRoleEntity,
  RolePermissionEntity,
  RefreshTokenEntity,
  AuditLogEntity,
] as const;
