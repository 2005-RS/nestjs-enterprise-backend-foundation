import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { BasePersistenceEntity } from '../../../../../infrastructure/database/entities/base-persistence.entity';
import { RoleEntity } from '../../../../../modules/roles/infrastructure/persistence/entities/role.entity';
import { UserEntity } from './user.entity';

@Entity({ name: 'user_roles' })
@Index('uq_user_roles_user_id_role_id', ['userId', 'roleId'], { unique: true })
@Index('idx_user_roles_role_id', ['roleId'])
export class UserRoleEntity extends BasePersistenceEntity {
  @Column({
    name: 'user_id',
    type: 'char',
    length: 36,
  })
  userId!: string;

  @Column({
    name: 'role_id',
    type: 'char',
    length: 36,
  })
  roleId!: string;

  @ManyToOne(() => UserEntity, (user) => user.userRoles, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @ManyToOne(() => RoleEntity, (role) => role.userRoles, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role!: RoleEntity;
}

