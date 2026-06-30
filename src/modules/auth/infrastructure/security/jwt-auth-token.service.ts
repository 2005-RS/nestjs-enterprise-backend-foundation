import { Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { AuthConfig } from '../../../../config/auth.config';
import {
  AuthTokenService,
  IssuedAccessToken,
  IssuedRefreshToken,
  ParsedRefreshToken,
} from '../../application/services/auth-token.service';

const DURATION_MULTIPLIERS: Record<string, number> = {
  ms: 1,
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

@Injectable()
export class JwtAuthTokenService extends AuthTokenService {
  private readonly authConfig: AuthConfig;

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    super();
    this.authConfig = this.configService.getOrThrow<AuthConfig>('auth');
  }

  async issueAccessToken(
    userId: string,
    tokenVersion: number,
  ): Promise<IssuedAccessToken> {
    const issuedAt = new Date();
    const expiresAt = new Date(
      issuedAt.getTime() + this.parseDurationToMilliseconds(this.authConfig.accessToken.expiresIn),
    );
    const token = await this.jwtService.signAsync(
      {
        sub: userId,
        tv: tokenVersion,
        type: 'access',
      },
      {
        secret: this.authConfig.accessToken.secret,
        issuer: this.authConfig.issuer,
        audience: this.authConfig.audience,
        expiresIn: this.authConfig.accessToken.expiresIn,
      },
    );

    return {
      token,
      expiresAt,
    };
  }

  issueRefreshToken(tokenVersion: number): IssuedRefreshToken {
    const secret = randomBytes(32).toString('base64url');
    const token = `${randomUUID()}.${secret}.${tokenVersion}`;
    const expiresAt = new Date(
      Date.now() +
        this.parseDurationToMilliseconds(this.authConfig.refreshToken.expiresIn),
    );

    return {
      token,
      tokenHash: this.hashRefreshToken(token),
      expiresAt,
    };
  }

  hashRefreshToken(rawRefreshToken: string): string {
    return createHash('sha256').update(rawRefreshToken).digest('hex');
  }

  parseRefreshToken(rawRefreshToken: string): ParsedRefreshToken {
    const tokenParts = rawRefreshToken.split('.');

    if (tokenParts.length !== 3) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const tokenVersion = Number.parseInt(tokenParts[2], 10);

    if (!Number.isInteger(tokenVersion) || tokenVersion < 0) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    return {
      tokenVersion,
    };
  }

  private parseDurationToMilliseconds(duration: string | number): number {
    if (typeof duration === 'number') {
      return duration * 1000;
    }

    const normalizedDuration = duration.trim();
    const durationMatch = normalizedDuration.match(/^(\d+)(ms|s|m|h|d)$/i);

    if (!durationMatch) {
      throw new InternalServerErrorException(
        `Unsupported token duration format: ${duration}`,
      );
    }

    const amount = Number.parseInt(durationMatch[1], 10);
    const unit = durationMatch[2].toLowerCase();

    return amount * DURATION_MULTIPLIERS[unit];
  }
}

