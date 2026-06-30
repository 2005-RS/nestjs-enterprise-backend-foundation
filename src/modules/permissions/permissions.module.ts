import { Module } from '@nestjs/common';
import { PermissionsApplicationModule } from './application/permissions-application.module';
import { PermissionsInfrastructureModule } from './infrastructure/permissions-infrastructure.module';
import { PermissionsPresentationModule } from './presentation/permissions-presentation.module';

@Module({
  imports: [
    PermissionsPresentationModule,
    PermissionsApplicationModule,
    PermissionsInfrastructureModule,
  ],
  exports: [PermissionsApplicationModule, PermissionsInfrastructureModule],
})
export class PermissionsModule {}
