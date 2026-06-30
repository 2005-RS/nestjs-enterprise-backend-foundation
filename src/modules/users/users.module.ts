import { Module } from '@nestjs/common';
import { UsersApplicationModule } from './application/users-application.module';
import { UsersInfrastructureModule } from './infrastructure/users-infrastructure.module';
import { UsersPresentationModule } from './presentation/users-presentation.module';

@Module({
  imports: [
    UsersPresentationModule,
    UsersApplicationModule,
    UsersInfrastructureModule,
  ],
  exports: [UsersApplicationModule, UsersInfrastructureModule],
})
export class UsersModule {}
