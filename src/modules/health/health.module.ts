import { Module } from '@nestjs/common';
import { HealthApplicationModule } from './application/health-application.module';
import { HealthInfrastructureModule } from './infrastructure/health-infrastructure.module';
import { HealthPresentationModule } from './presentation/health-presentation.module';

@Module({
  imports: [
    HealthPresentationModule,
    HealthApplicationModule,
    HealthInfrastructureModule,
  ],
})
export class HealthModule {}

