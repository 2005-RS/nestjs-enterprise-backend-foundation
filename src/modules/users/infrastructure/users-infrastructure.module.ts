import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditApplicationModule } from '../../audit/application/audit-application.module';
import { UserManagementEventPublisher } from '../application/events/user-management-event.publisher';
import { UserRepository } from '../application/repositories/user.repository';
import { UserRoleRepository } from '../application/repositories/user-role.repository';
import { AuditUserManagementEventPublisher } from './events/audit-user-management-event.publisher';
import { UserEntity } from './persistence/entities/user.entity';
import { UserRoleEntity } from './persistence/entities/user-role.entity';
import { TypeOrmUserRepository } from './persistence/repositories/typeorm-user.repository';
import { TypeOrmUserRoleRepository } from './persistence/repositories/typeorm-user-role.repository';

@Module({
  imports: [
    AuditApplicationModule,
    TypeOrmModule.forFeature([UserEntity, UserRoleEntity]),
  ],
  providers: [
    TypeOrmUserRepository,
    TypeOrmUserRoleRepository,
    AuditUserManagementEventPublisher,
    {
      provide: UserRepository,
      useExisting: TypeOrmUserRepository,
    },
    {
      provide: UserRoleRepository,
      useExisting: TypeOrmUserRoleRepository,
    },
    {
      provide: UserManagementEventPublisher,
      useExisting: AuditUserManagementEventPublisher,
    },
  ],
  exports: [
    UserRepository,
    UserRoleRepository,
    UserManagementEventPublisher,
  ],
})
export class UsersInfrastructureModule {}
