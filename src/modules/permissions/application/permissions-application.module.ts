import { Module } from '@nestjs/common';
import { PermissionsInfrastructureModule } from '../infrastructure/permissions-infrastructure.module';

@Module({
  imports: [PermissionsInfrastructureModule],
})
export class PermissionsApplicationModule {}
