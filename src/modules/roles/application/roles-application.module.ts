import { Module } from '@nestjs/common';
import { PermissionsInfrastructureModule } from '../../permissions/infrastructure/permissions-infrastructure.module';
import { RolesInfrastructureModule } from '../infrastructure/roles-infrastructure.module';
import { RolePermissionManagementService } from './services/role-permission-management.service';

@Module({
  imports: [RolesInfrastructureModule, PermissionsInfrastructureModule],
  providers: [RolePermissionManagementService],
  exports: [RolePermissionManagementService],
})
export class RolesApplicationModule {}
