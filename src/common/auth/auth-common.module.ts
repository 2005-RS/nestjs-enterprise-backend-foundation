import { Module } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  providers: [AuthGuard, RolesGuard, PermissionsGuard],
  exports: [AuthGuard, RolesGuard, PermissionsGuard],
})
export class AuthCommonModule {}
