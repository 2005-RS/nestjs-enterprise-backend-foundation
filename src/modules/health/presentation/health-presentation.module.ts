import { Module } from '@nestjs/common';
import { HealthApplicationModule } from '../application/health-application.module';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [HealthApplicationModule],
  controllers: [HealthController],
})
export class HealthPresentationModule {}
