import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditApplicationModule } from '../../audit/application/audit-application.module';
import { RoleManagementEventPublisher } from '../application/events/role-management-event.publisher';
import { RolePermissionRepository } from '../application/repositories/role-permission.repository';
import { RoleRepository } from '../application/repositories/role.repository';
import { AuditRoleManagementEventPublisher } from './events/audit-role-management-event.publisher';
import { RoleEntity } from './persistence/entities/role.entity';
import { RolePermissionEntity } from './persistence/entities/role-permission.entity';
import { TypeOrmRolePermissionRepository } from './persistence/repositories/typeorm-role-permission.repository';
import { TypeOrmRoleRepository } from './persistence/repositories/typeorm-role.repository';

@Module({
  imports: [
    AuditApplicationModule,
    TypeOrmModule.forFeature([RoleEntity, RolePermissionEntity]),
  ],
  providers: [
    TypeOrmRoleRepository,
    TypeOrmRolePermissionRepository,
    AuditRoleManagementEventPublisher,
    {
      provide: RoleRepository,
      useExisting: TypeOrmRoleRepository,
    },
    {
      provide: RolePermissionRepository,
      useExisting: TypeOrmRolePermissionRepository,
    },
    {
      provide: RoleManagementEventPublisher,
      useExisting: AuditRoleManagementEventPublisher,
    },
  ],
  exports: [
    RoleRepository,
    RolePermissionRepository,
    RoleManagementEventPublisher,
  ],
})
export class RolesInfrastructureModule {}
