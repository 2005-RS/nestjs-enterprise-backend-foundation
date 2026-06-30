import { Module } from '@nestjs/common';
import { ObservabilityCommonModule } from '../../../common/observability/observability-common.module';
import { AuditInfrastructureModule } from '../infrastructure/audit-infrastructure.module';
import { AuditLogService } from './services/audit-log.service';

@Module({
  imports: [ObservabilityCommonModule, AuditInfrastructureModule],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditApplicationModule {}
