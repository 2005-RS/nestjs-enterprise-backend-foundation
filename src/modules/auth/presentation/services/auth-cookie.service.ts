import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { AuthConfig } from '../../../../config/auth.config';
import { AuthenticatedSession } from '../../application/services/authentication.service';

type CookieAwareRequest = Request & {
  cookies?: Record<string, string | undefined>;
};

@Injectable()
export class AuthCookieService {
  private readonly authConfig: AuthConfig;

  constructor(private readonly configService: ConfigService) {
    this.authConfig = this.configService.getOrThrow<AuthConfig>('auth');
  }

  writeAuthenticationCookies(
    response: Response,
    session: AuthenticatedSession,
  ): void {
    response.cookie(
      this.authConfig.cookies.accessTokenName,
      session.accessToken,
      {
        ...this.buildSharedCookieOptions(),
        expires: session.accessTokenExpiresAt,
      },
    );
    response.cookie(
      this.authConfig.cookies.refreshTokenName,
      session.refreshToken,
      {
        ...this.buildSharedCookieOptions(),
        expires: session.refreshTokenExpiresAt,
      },
    );
  }

  clearAuthenticationCookies(response: Response): void {
    response.clearCookie(
      this.authConfig.cookies.accessTokenName,
      this.buildSharedCookieOptions(),
    );
    response.clearCookie(
      this.authConfig.cookies.refreshTokenName,
      this.buildSharedCookieOptions(),
    );
  }

  readRefreshToken(request: Request): string | null {
    const cookieAwareRequest = request as CookieAwareRequest;

    return cookieAwareRequest.cookies?.[this.authConfig.cookies.refreshTokenName] ?? null;
  }

  private buildSharedCookieOptions() {
    return {
      httpOnly: true,
      sameSite: this.authConfig.cookies.sameSite,
      secure: this.authConfig.cookies.secure,
      domain: this.authConfig.cookies.domain,
      path: this.authConfig.cookies.path,
    } as const;
  }
}

