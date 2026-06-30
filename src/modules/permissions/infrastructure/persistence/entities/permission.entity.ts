import {
  Column,
  Entity,
  Index,
  OneToMany,
} from 'typeorm';
import { SoftDeletablePersistenceEntity } from '../../../../../infrastructure/database/entities/soft-deletable-persistence.entity';
import { RolePermissionEntity } from '../../../../../modules/roles/infrastructure/persistence/entities/role-permission.entity';

@Entity({ name: 'permissions' })
@Index('uq_permissions_code', ['code'], { unique: true })
@Index('uq_permissions_name', ['name'], { unique: true })
export class PermissionEntity extends SoftDeletablePersistenceEntity {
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

  @OneToMany(
    () => RolePermissionEntity,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions!: RolePermissionEntity[];
}
