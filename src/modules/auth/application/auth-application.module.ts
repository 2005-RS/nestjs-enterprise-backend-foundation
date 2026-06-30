import { Module } from '@nestjs/common';
import { UsersInfrastructureModule } from '../../users/infrastructure/users-infrastructure.module';
import { AuthInfrastructureModule } from '../infrastructure/auth-infrastructure.module';
import { AuthenticationService } from './services/authentication.service';

@Module({
  imports: [AuthInfrastructureModule, UsersInfrastructureModule],
  providers: [AuthenticationService],
  exports: [AuthenticationService],
})
export class AuthApplicationModule {}
