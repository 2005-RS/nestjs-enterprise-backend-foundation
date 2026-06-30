import {
  Column,
  Entity,
  Index,
  OneToMany,
} from 'typeorm';
import { SoftDeletablePersistenceEntity } from '../../../../../infrastructure/database/entities/soft-deletable-persistence.entity';
import { AuditLogEntity } from '../../../../../modules/audit/infrastructure/persistence/entities/audit-log.entity';
import { RefreshTokenEntity } from '../../../../../modules/auth/infrastructure/persistence/entities/refresh-token.entity';
import { UserStatus } from '../../../domain/enums/user-status.enum';
import { UserRoleEntity } from './user-role.entity';

@Entity({ name: 'users' })
@Index('uq_users_email', ['email'], { unique: true })
@Index('idx_users_status', ['status'])
export class UserEntity extends SoftDeletablePersistenceEntity {
  @Column({
    name: 'email',
    type: 'varchar',
    length: 191,
  })
  email!: string;

  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash!: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.Pending,
  })
  status!: UserStatus;

  @Column({
    name: 'token_version',
    type: 'int',
    unsigned: true,
    default: 0,
  })
  tokenVersion!: number;

  @OneToMany(() => UserRoleEntity, (userRole) => userRole.user)
  userRoles!: UserRoleEntity[];

  @OneToMany(
    () => RefreshTokenEntity,
    (refreshToken) => refreshToken.user,
  )
  refreshTokens!: RefreshTokenEntity[];

  @OneToMany(() => AuditLogEntity, (auditLog) => auditLog.actorUser)
  auditLogs!: AuditLogEntity[];
}
