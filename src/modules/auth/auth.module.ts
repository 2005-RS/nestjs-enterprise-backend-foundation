import { Module } from '@nestjs/common';
import { AuthApplicationModule } from './application/auth-application.module';
import { AuthInfrastructureModule } from './infrastructure/auth-infrastructure.module';
import { AuthPresentationModule } from './presentation/auth-presentation.module';

@Module({
  imports: [
    AuthPresentationModule,
    AuthApplicationModule,
    AuthInfrastructureModule,
  ],
  exports: [AuthApplicationModule, AuthInfrastructureModule],
})
export class AuthModule {}
