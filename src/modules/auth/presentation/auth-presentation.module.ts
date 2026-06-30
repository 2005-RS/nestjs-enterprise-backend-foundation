import { Module } from '@nestjs/common';
import { AuthApplicationModule } from '../application/auth-application.module';
import { AuthController } from './controllers/auth.controller';
import { AuthCookieService } from './services/auth-cookie.service';

@Module({
  imports: [AuthApplicationModule],
  controllers: [AuthController],
  providers: [AuthCookieService],
})
export class AuthPresentationModule {}
