import { ConfigType, registerAs } from '@nestjs/config';

type CacheDriver = 'memory' | 'redis';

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

const cacheConfig = registerAs('cache', () => ({
  enabled: parseBoolean(process.env.CACHE_ENABLED, false),
  driver: (process.env.CACHE_DRIVER ?? 'memory') as CacheDriver,
  ttlSeconds: parseNumber(process.env.CACHE_TTL_SECONDS, 60),
  keyPrefix: process.env.CACHE_KEY_PREFIX ?? 'backend-foundation',
  host: process.env.CACHE_HOST ?? 'localhost',
  port: parseNumber(process.env.CACHE_PORT, 6379),
}));

export type CacheConfig = ConfigType<typeof cacheConfig>;

export default cacheConfig;

