import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthConfig } from '../../../config/auth.config';
import { AuditApplicationModule } from '../../audit/application/audit-application.module';
import { PermissionEntity } from '../../permissions/infrastructure/persistence/entities/permission.entity';
import { RoleEntity } from '../../roles/infrastructure/persistence/entities/role.entity';
import { RolePermissionEntity } from '../../roles/infrastructure/persistence/entities/role-permission.entity';
import { UserEntity } from '../../users/infrastructure/persistence/entities/user.entity';
import { UserRoleEntity } from '../../users/infrastructure/persistence/entities/user-role.entity';
import { RefreshTokenRepository } from '../application/repositories/refresh-token.repository';
import { AuthenticationEventPublisher } from '../application/events/authentication-event.publisher';
import { AuthenticatedUserReader } from '../application/services/authenticated-user-reader.service';
import { AuthTokenService } from '../application/services/auth-token.service';
import { PasswordHashingService } from '../application/services/password-hashing.service';
import { AuditAuthenticationEventPublisher } from './events/audit-authentication-event.publisher';
import { RefreshTokenEntity } from './persistence/entities/refresh-token.entity';
import { TypeOrmRefreshTokenRepository } from './persistence/repositories/typeorm-refresh-token.repository';
import { CryptoPasswordHashingService } from './security/crypto-password-hashing.service';
import { JwtAuthTokenService } from './security/jwt-auth-token.service';
import { RepositoryAuthenticatedUserReader } from './services/repository-authenticated-user-reader.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const auth = configService.getOrThrow<AuthConfig>('auth');

        return {
          secret: auth.accessToken.secret,
          signOptions: {
            issuer: auth.issuer,
            audience: auth.audience,
          },
        };
      },
    }),
    PassportModule.register({ defaultStrategy: 'jwt', session: false }),
    TypeOrmModule.forFeature([
      RefreshTokenEntity,
      UserEntity,
      UserRoleEntity,
      RoleEntity,
      RolePermissionEntity,
      PermissionEntity,
    ]),
    AuditApplicationModule,
  ],
  providers: [
    JwtStrategy,
    TypeOrmRefreshTokenRepository,
    CryptoPasswordHashingService,
    JwtAuthTokenService,
    AuditAuthenticationEventPublisher,
    RepositoryAuthenticatedUserReader,
    {
      provide: RefreshTokenRepository,
      useExisting: TypeOrmRefreshTokenRepository,
    },
    {
      provide: AuthenticationEventPublisher,
      useExisting: AuditAuthenticationEventPublisher,
    },
    {
      provide: AuthenticatedUserReader,
      useExisting: RepositoryAuthenticatedUserReader,
    },
    {
      provide: PasswordHashingService,
      useExisting: CryptoPasswordHashingService,
    },
    {
      provide: AuthTokenService,
      useExisting: JwtAuthTokenService,
    },
  ],
  exports: [
    PassportModule,
    JwtModule,
    RefreshTokenRepository,
    AuthenticationEventPublisher,
    AuthenticatedUserReader,
    PasswordHashingService,
    AuthTokenService,
  ],
})
export class AuthInfrastructureModule {}
