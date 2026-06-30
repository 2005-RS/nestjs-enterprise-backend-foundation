import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../infrastructure/database/database.module';
import { AuthInfrastructureModule } from '../../auth/infrastructure/auth-infrastructure.module';
import { RolesInfrastructureModule } from '../../roles/infrastructure/roles-infrastructure.module';
import { UsersInfrastructureModule } from '../infrastructure/users-infrastructure.module';
import { CurrentUserProfileService } from './services/current-user-profile.service';
import { UserRoleManagementService } from './services/user-role-management.service';
import { UsersManagementService } from './services/users-management.service';

@Module({
  imports: [
    DatabaseModule,
    UsersInfrastructureModule,
    RolesInfrastructureModule,
    AuthInfrastructureModule,
  ],
  providers: [
    CurrentUserProfileService,
    UsersManagementService,
    UserRoleManagementService,
  ],
  exports: [
    CurrentUserProfileService,
    UsersManagementService,
    UserRoleManagementService,
  ],
})
export class UsersApplicationModule {}
