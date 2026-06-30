import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AuditLogRepository,
  CreateAuditLogRepositoryPayload,
} from '../../../application/repositories/audit-log.repository';
import { AuditLogEntity } from '../entities/audit-log.entity';

@Injectable()
export class TypeOrmAuditLogRepository extends AuditLogRepository {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditLogEntityRepository: Repository<AuditLogEntity>,
  ) {
    super();
  }

  async create(
    payload: CreateAuditLogRepositoryPayload,
  ): Promise<void> {
    await this.auditLogEntityRepository.save(
      this.auditLogEntityRepository.create({
        actorUserId: payload.actorUserId,
        eventName: payload.eventName,
        resourceType: payload.resourceType,
        resourceId: payload.resourceId,
        outcome: payload.outcome,
        source: payload.source,
        requestId: payload.requestId,
        correlationId: payload.correlationId,
        ipAddress: payload.ipAddress,
        userAgent: payload.userAgent,
        metadata: payload.metadata,
        occurredAt: payload.occurredAt,
      }),
    );
  }
}
