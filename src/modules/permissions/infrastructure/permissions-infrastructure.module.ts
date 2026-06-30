import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionRepository } from '../application/repositories/permission.repository';
import { PermissionEntity } from './persistence/entities/permission.entity';
import { TypeOrmPermissionRepository } from './persistence/repositories/typeorm-permission.repository';

@Module({
  imports: [TypeOrmModule.forFeature([PermissionEntity])],
  providers: [
    TypeOrmPermissionRepository,
    {
      provide: PermissionRepository,
      useExisting: TypeOrmPermissionRepository,
    },
  ],
  exports: [PermissionRepository],
})
export class PermissionsInfrastructureModule {}
