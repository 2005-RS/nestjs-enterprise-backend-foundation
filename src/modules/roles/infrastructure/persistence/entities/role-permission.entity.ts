import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { BasePersistenceEntity } from '../../../../../infrastructure/database/entities/base-persistence.entity';
import { PermissionEntity } from '../../../../../modules/permissions/infrastructure/persistence/entities/permission.entity';
import { RoleEntity } from './role.entity';

@Entity({ name: 'role_permissions' })
@Index('uq_role_permissions_role_id_permission_id', ['roleId', 'permissionId'], {
  unique: true,
})
@Index('idx_role_permissions_permission_id', ['permissionId'])
export class RolePermissionEntity extends BasePersistenceEntity {
  @Column({
    name: 'role_id',
    type: 'char',
    length: 36,
  })
  roleId!: string;

  @Column({
    name: 'permission_id',
    type: 'char',
    length: 36,
  })
  permissionId!: string;

  @ManyToOne(() => RoleEntity, (role) => role.rolePermissions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role!: RoleEntity;

  @ManyToOne(() => PermissionEntity, (permission) => permission.rolePermissions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'permission_id' })
  permission!: PermissionEntity;
}

