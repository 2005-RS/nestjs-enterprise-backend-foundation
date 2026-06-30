import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogRepository } from '../application/repositories/audit-log.repository';
import { AuditLogEntity } from './persistence/entities/audit-log.entity';
import { TypeOrmAuditLogRepository } from './persistence/repositories/typeorm-audit-log.repository';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLogEntity])],
  providers: [
    TypeOrmAuditLogRepository,
    {
      provide: AuditLogRepository,
      useExisting: TypeOrmAuditLogRepository,
    },
  ],
  exports: [AuditLogRepository],
})
export class AuditInfrastructureModule {}
