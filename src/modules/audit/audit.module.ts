import { Module } from '@nestjs/common';
import { AuditApplicationModule } from './application/audit-application.module';
import { AuditInfrastructureModule } from './infrastructure/audit-infrastructure.module';
import { AuditPresentationModule } from './presentation/audit-presentation.module';

@Module({
  imports: [
    AuditPresentationModule,
    AuditApplicationModule,
    AuditInfrastructureModule,
  ],
})
export class AuditModule {}

