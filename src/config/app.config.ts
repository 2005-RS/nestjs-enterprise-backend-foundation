import { ConfigType, registerAs } from '@nestjs/config';

export const APP_LOG_LEVELS = [
  'error',
  'warn',
  'log',
  'debug',
  'verbose',
] as const;

export type AppLogLevel = (typeof APP_LOG_LEVELS)[number];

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

function parseOrigins(value: string | undefined, fallback: string[]): string[] {
  if (value === undefined || value.trim() === '') {
    return fallback;
  }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

const appConfig = registerAs('app', () => ({
  name: process.env.APP_NAME ?? 'backend-foundation',
  env: process.env.NODE_ENV ?? 'development',
  host: process.env.APP_HOST ?? '0.0.0.0',
  port: parseNumber(process.env.PORT, 3000),
  globalPrefix: process.env.API_PREFIX ?? 'api',
  logging: {
    level: (process.env.APP_LOG_LEVEL ?? 'log') as AppLogLevel,
  },
  swagger: {
    enabled: parseBoolean(process.env.SWAGGER_ENABLED, true),
    path: process.env.SWAGGER_PATH ?? 'docs',
  },
  cors: {
    enabled: parseBoolean(process.env.CORS_ENABLED, true),
    credentials: parseBoolean(process.env.CORS_CREDENTIALS, true),
    allowedOrigins: parseOrigins(process.env.CORS_ALLOWED_ORIGINS, [
      'http://localhost:3000',
    ]),
  },
}));

export type AppConfig = ConfigType<typeof appConfig>;

export default appConfig;
