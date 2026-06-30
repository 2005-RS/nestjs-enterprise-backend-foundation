import { Module } from '@nestjs/common';
import { AuthCommonModule } from '../../../common/auth/auth-common.module';
import { UsersApplicationModule } from '../application/users-application.module';
import { UsersController } from './controllers/users.controller';

@Module({
  imports: [UsersApplicationModule, AuthCommonModule],
  controllers: [UsersController],
})
export class UsersPresentationModule {}
