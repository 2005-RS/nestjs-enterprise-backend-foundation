import { Module } from '@nestjs/common';
import { HealthInfrastructureModule } from '../infrastructure/health-infrastructure.module';
import { HealthCheckService } from './services/health-check.service';

@Module({
  imports: [HealthInfrastructureModule],
  providers: [HealthCheckService],
  exports: [HealthCheckService],
})
export class HealthApplicationModule {}
