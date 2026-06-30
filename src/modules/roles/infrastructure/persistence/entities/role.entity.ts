import {
  Column,
  Entity,
  Index,
  OneToMany,
} from 'typeorm';
import { SoftDeletablePersistenceEntity } from '../../../../../infrastructure/database/entities/soft-deletable-persistence.entity';
import { RolePermissionEntity } from './role-permission.entity';
import { UserRoleEntity } from '../../../../../modules/users/infrastructure/persistence/entities/user-role.entity';

@Entity({ name: 'roles' })
@Index('uq_roles_code', ['code'], { unique: true })
@Index('uq_roles_name', ['name'], { unique: true })
export class RoleEntity extends SoftDeletablePersistenceEntity {
  @Column({
    name: 'code',
    type: 'varchar',
    length: 100,
  })
  code!: string;

  @Column({
    name: 'name',
    type: 'varchar',
    length: 150,
  })
  name!: string;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  description!: string | null;

  @OneToMany(() => UserRoleEntity, (userRole) => userRole.role)
  userRoles!: UserRoleEntity[];

  @OneToMany(
    () => RolePermissionEntity,
    (rolePermission) => rolePermission.role,
  )
  rolePermissions!: RolePermissionEntity[];
}

