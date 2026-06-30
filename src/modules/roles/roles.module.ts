import { Module } from '@nestjs/common';
import { RolesApplicationModule } from './application/roles-application.module';
import { RolesInfrastructureModule } from './infrastructure/roles-infrastructure.module';
import { RolesPresentationModule } from './presentation/roles-presentation.module';

@Module({
  imports: [
    RolesPresentationModule,
    RolesApplicationModule,
    RolesInfrastructureModule,
  ],
  exports: [RolesApplicationModule, RolesInfrastructureModule],
})
export class RolesModule {}
