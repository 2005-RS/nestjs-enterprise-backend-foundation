import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BasePersistenceEntity } from '../../../../../infrastructure/database/entities/base-persistence.entity';
import { UserEntity } from '../../../../../modules/users/infrastructure/persistence/entities/user.entity';

@Entity({ name: 'refresh_tokens' })
@Index('uq_refresh_tokens_token_hash', ['tokenHash'], { unique: true })
@Index('idx_refresh_tokens_user_id', ['userId'])
@Index('idx_refresh_tokens_family_id', ['familyId'])
@Index('idx_refresh_tokens_expires_at', ['expiresAt'])
@Index('idx_refresh_tokens_revoked_at', ['revokedAt'])
export class RefreshTokenEntity extends BasePersistenceEntity {
  @Column({
    name: 'user_id',
    type: 'char',
    length: 36,
  })
  userId!: string;

  @Column({
    name: 'family_id',
    type: 'char',
    length: 36,
  })
  familyId!: string;

  @Column({
    name: 'token_hash',
    type: 'char',
    length: 64,
    select: false,
  })
  tokenHash!: string;

  @Column({
    name: 'expires_at',
    type: 'datetime',
  })
  expiresAt!: Date;

  @Column({
    name: 'last_used_at',
    type: 'datetime',
    nullable: true,
  })
  lastUsedAt!: Date | null;

  @Column({
    name: 'revoked_at',
    type: 'datetime',
    nullable: true,
  })
  revokedAt!: Date | null;

  @Column({
    name: 'replaced_by_token_id',
    type: 'char',
    length: 36,
    nullable: true,
  })
  replacedByTokenId!: string | null;

  @Column({
    name: 'issued_ip',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  issuedIp!: string | null;

  @Column({
    name: 'issued_user_agent',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  issuedUserAgent!: string | null;

  @Column({
    name: 'revoked_ip',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  revokedIp!: string | null;

  @Column({
    name: 'revoked_user_agent',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  revokedUserAgent!: string | null;

  @Column({
    name: 'revoked_reason',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  revokedReason!: string | null;

  @ManyToOne(() => UserEntity, (user) => user.refreshTokens, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @ManyToOne(() => RefreshTokenEntity, (refreshToken) => refreshToken.replacedTokens, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'replaced_by_token_id' })
  replacedByToken!: RefreshTokenEntity | null;

  @OneToMany(
    () => RefreshTokenEntity,
    (refreshToken) => refreshToken.replacedByToken,
  )
  replacedTokens!: RefreshTokenEntity[];
}

