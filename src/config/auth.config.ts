import { ConfigType, registerAs } from '@nestjs/config';

type CookieSameSite = 'lax' | 'strict' | 'none';

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
}

function parseNumber(value: string | undefined, defaultValue: number): number {
  if (value === undefined || value.trim() === '') {
    return defaultValue;
  }

  return Number.parseInt(value, 10);
}

const authConfig = registerAs('auth', () => ({
  issuer: process.env.JWT_ISSUER ?? 'backend-foundation',
  audience: process.env.JWT_AUDIENCE ?? 'backend-clients',
  accessToken: {
    secret: process.env.JWT_ACCESS_SECRET ?? '',
    expiresIn: process.env.JWT_ACCESS_TTL ?? '15m',
  },
  refreshToken: {
    secret: process.env.JWT_REFRESH_SECRET ?? '',
    expiresIn: process.env.JWT_REFRESH_TTL ?? '7d',
    rotationGracePeriodSeconds: parseNumber(
      process.env.JWT_REFRESH_ROTATION_GRACE_SECONDS,
      30,
    ),
  },
  cookies: {
    accessTokenName: process.env.JWT_ACCESS_COOKIE_NAME ?? 'access_token',
    refreshTokenName: process.env.JWT_REFRESH_COOKIE_NAME ?? 'refresh_token',
    domain: process.env.COOKIE_DOMAIN,
    path: process.env.COOKIE_PATH ?? '/',
    secure: parseBoolean(
      process.env.COOKIE_SECURE,
      process.env.NODE_ENV === 'production',
    ),
    sameSite: (process.env.COOKIE_SAME_SITE ?? 'lax') as CookieSameSite,
  },
}));

export type AuthConfig = ConfigType<typeof authConfig>;

export default authConfig;

