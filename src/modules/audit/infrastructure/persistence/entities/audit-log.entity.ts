import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { BasePersistenceEntity } from '../../../../../infrastructure/database/entities/base-persistence.entity';
import { UserEntity } from '../../../../../modules/users/infrastructure/persistence/entities/user.entity';

@Entity({ name: 'audit_logs' })
@Index('idx_audit_logs_actor_user_id', ['actorUserId'])
@Index('idx_audit_logs_event_name', ['eventName'])
@Index('idx_audit_logs_request_id', ['requestId'])
@Index('idx_audit_logs_correlation_id', ['correlationId'])
@Index('idx_audit_logs_occurred_at', ['occurredAt'])
@Index('idx_audit_logs_resource_type_resource_id', ['resourceType', 'resourceId'])
export class AuditLogEntity extends BasePersistenceEntity {
  @Column({
    name: 'actor_user_id',
    type: 'char',
    length: 36,
    nullable: true,
  })
  actorUserId!: string | null;

  @Column({
    name: 'event_name',
    type: 'varchar',
    length: 150,
  })
  eventName!: string;

  @Column({
    name: 'resource_type',
    type: 'varchar',
    length: 100,
  })
  resourceType!: string;

  @Column({
    name: 'resource_id',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  resourceId!: string | null;

  @Column({
    name: 'outcome',
    type: 'varchar',
    length: 50,
  })
  outcome!: string;

  @Column({
    name: 'source',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  source!: string | null;

  @Column({
    name: 'request_id',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  requestId!: string | null;

  @Column({
    name: 'correlation_id',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  correlationId!: string | null;

  @Column({
    name: 'ip_address',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  ipAddress!: string | null;

  @Column({
    name: 'user_agent',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  userAgent!: string | null;

  @Column({
    name: 'metadata',
    type: 'json',
    nullable: true,
  })
  metadata!: Record<string, unknown> | null;

  @Column({
    name: 'occurred_at',
    type: 'datetime',
  })
  occurredAt!: Date;

  @ManyToOne(() => UserEntity, (user) => user.auditLogs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'actor_user_id' })
  actorUser!: UserEntity | null;
}

