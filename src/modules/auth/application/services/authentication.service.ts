import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { AuthenticatedUser } from '../../../../common/auth/interfaces/authenticated-user.interface';
import { UserRepository } from '../../../users/application/repositories/user.repository';
import { UserStatus } from '../../../users/domain/enums/user-status.enum';
import {
  CreateRefreshTokenRepositoryPayload,
  RefreshTokenRepository,
} from '../repositories/refresh-token.repository';
import { AuthenticationEventPublisher } from '../events/authentication-event.publisher';
import { AuthenticatedUserReader } from './authenticated-user-reader.service';
import {
  AuthTokenService,
  IssuedAccessToken,
  IssuedRefreshToken,
} from './auth-token.service';
import { PasswordHashingService } from './password-hashing.service';

export interface AuthenticationRequestContext {
  requestId: string | null;
  correlationId: string | null;
  ip: string | null;
  userAgent: string | null;
}

export interface LoginCommand {
  email: string;
  password: string;
}

export interface AuthenticatedSession {
  user: AuthenticatedUser;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}

@Injectable()
export class AuthenticationService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly authTokenService: AuthTokenService,
    private readonly passwordHashingService: PasswordHashingService,
    private readonly authenticatedUserReader: AuthenticatedUserReader,
    private readonly authenticationEventPublisher: AuthenticationEventPublisher,
  ) {}

  async login(
    command: LoginCommand,
    context: AuthenticationRequestContext,
  ): Promise<AuthenticatedSession> {
    const user = await this.userRepository.findByEmail(command.email, {
      includePasswordHash: true,
    });

    if (!user?.passwordHash) {
      await this.publishAuthenticationEvent({
        type: 'auth.login.failed',
        email: command.email,
        reason: 'invalid_credentials',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Invalid credentials.');
    }

    const isPasswordValid = await this.passwordHashingService.verify(
      command.password,
      user.passwordHash,
    );

    if (!isPasswordValid || user.status !== UserStatus.Active) {
      await this.publishAuthenticationEvent({
        type: 'auth.login.failed',
        email: command.email,
        reason: 'invalid_credentials',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Invalid credentials.');
    }

    const authenticatedUser = await this.authenticatedUserReader.findByUserId(
      user.id,
    );

    if (!authenticatedUser) {
      await this.publishAuthenticationEvent({
        type: 'auth.login.failed',
        email: command.email,
        reason: 'authenticated_user_unavailable',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Authenticated user is not available.');
    }

    const tokens = await this.issueSessionTokens(
      user.id,
      user.tokenVersion,
      context,
    );

    await this.publishAuthenticationEvent({
      type: 'auth.login.succeeded',
      userId: user.id,
      email: user.email,
      occurredAt: new Date(),
      context,
    });

    return {
      user: authenticatedUser,
      accessToken: tokens.access.token,
      refreshToken: tokens.refresh.token,
      accessTokenExpiresAt: tokens.access.expiresAt,
      refreshTokenExpiresAt: tokens.refresh.expiresAt,
    };
  }

  async refresh(
    rawRefreshToken: string | null,
    context: AuthenticationRequestContext,
  ): Promise<AuthenticatedSession> {
    if (!rawRefreshToken) {
      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: null,
        reason: 'refresh_token_missing',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Refresh token cookie is missing.');
    }

    let parsedRefreshToken;

    try {
      parsedRefreshToken =
        this.authTokenService.parseRefreshToken(rawRefreshToken);
    } catch (error) {
      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: null,
        reason: 'invalid_refresh_token',
        occurredAt: new Date(),
        context,
      });
      throw error;
    }
    const refreshTokenHash =
      this.authTokenService.hashRefreshToken(rawRefreshToken);
    const storedRefreshToken =
      await this.refreshTokenRepository.findByTokenHash(refreshTokenHash);

    if (!storedRefreshToken) {
      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: null,
        reason: 'invalid_refresh_token',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const user = await this.userRepository.findById(storedRefreshToken.userId);

    if (!user || user.status !== UserStatus.Active) {
      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: storedRefreshToken.userId,
        reason: 'invalid_refresh_token',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Invalid refresh token.');
    }

    if (parsedRefreshToken.tokenVersion !== user.tokenVersion) {
      await this.refreshTokenRepository.revokeFamily({
        familyId: storedRefreshToken.familyId,
        revokedAt: new Date(),
        revokedIp: context.ip,
        revokedUserAgent: context.userAgent,
        revokedReason: 'token-version-mismatch',
      });

      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: user.id,
        reason: 'token_version_mismatch',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Refresh token is no longer valid.');
    }

    if (storedRefreshToken.revokedAt) {
      await this.refreshTokenRepository.revokeFamilyAndIncrementTokenVersion({
        familyId: storedRefreshToken.familyId,
        userId: user.id,
        nextTokenVersion: user.tokenVersion + 1,
        revokedAt: new Date(),
        revokedIp: context.ip,
        revokedUserAgent: context.userAgent,
        revokedReason: 'refresh-token-reuse-detected',
      });

      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: user.id,
        reason: 'refresh_token_reuse_detected',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Refresh token reuse detected.');
    }

    if (storedRefreshToken.expiresAt.getTime() <= Date.now()) {
      await this.refreshTokenRepository.revoke({
        tokenId: storedRefreshToken.id,
        revokedAt: new Date(),
        revokedIp: context.ip,
        revokedUserAgent: context.userAgent,
        revokedReason: 'refresh-token-expired',
      });

      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: user.id,
        reason: 'refresh_token_expired',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Refresh token has expired.');
    }

    const nextRefreshToken = this.authTokenService.issueRefreshToken(
      user.tokenVersion,
    );
    const rotatedRefreshToken = await this.refreshTokenRepository.rotate({
      currentTokenId: storedRefreshToken.id,
      revokedAt: new Date(),
      lastUsedAt: new Date(),
      revokedIp: context.ip,
      revokedUserAgent: context.userAgent,
      revokedReason: 'refresh-token-rotated',
      nextToken: this.buildRefreshTokenPayload(
        user.id,
        storedRefreshToken.familyId,
        nextRefreshToken,
        context,
      ),
    });
    const accessToken = await this.authTokenService.issueAccessToken(
      user.id,
      user.tokenVersion,
    );
    const authenticatedUser = await this.authenticatedUserReader.findByUserId(
      user.id,
    );

    if (!authenticatedUser) {
      await this.publishAuthenticationEvent({
        type: 'auth.refresh.failed',
        userId: user.id,
        reason: 'authenticated_user_unavailable',
        occurredAt: new Date(),
        context,
      });
      throw new UnauthorizedException('Authenticated user is not available.');
    }

    await this.publishAuthenticationEvent({
      type: 'auth.refresh.succeeded',
      userId: user.id,
      email: user.email,
      occurredAt: new Date(),
      context,
    });

    return {
      user: authenticatedUser,
      accessToken: accessToken.token,
      refreshToken: nextRefreshToken.token,
      accessTokenExpiresAt: accessToken.expiresAt,
      refreshTokenExpiresAt: rotatedRefreshToken.expiresAt,
    };
  }

  private async issueSessionTokens(
    userId: string,
    tokenVersion: number,
    context: AuthenticationRequestContext,
  ): Promise<{
    access: IssuedAccessToken;
    refresh: IssuedRefreshToken;
  }> {
    const access = await this.authTokenService.issueAccessToken(
      userId,
      tokenVersion,
    );
    const refresh = this.authTokenService.issueRefreshToken(tokenVersion);

    await this.refreshTokenRepository.create(
      this.buildRefreshTokenPayload(userId, randomUUID(), refresh, context),
    );

    return {
      access,
      refresh,
    };
  }

  private async publishAuthenticationEvent(
    event: Parameters<AuthenticationEventPublisher['publish']>[0],
  ): Promise<void> {
    await this.authenticationEventPublisher.publish(event);
  }

  private buildRefreshTokenPayload(
    userId: string,
    familyId: string,
    refreshToken: IssuedRefreshToken,
    context: AuthenticationRequestContext,
  ): CreateRefreshTokenRepositoryPayload {
    return {
      userId,
      familyId,
      tokenHash: refreshToken.tokenHash,
      expiresAt: refreshToken.expiresAt,
      issuedIp: context.ip,
      issuedUserAgent: context.userAgent,
    };
  }

}
