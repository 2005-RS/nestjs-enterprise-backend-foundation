import { ConfigType, registerAs } from '@nestjs/config';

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

const queueConfig = registerAs('queue', () => ({
  enabled: parseBoolean(process.env.QUEUE_ENABLED, false),
  host: process.env.QUEUE_HOST ?? 'localhost',
  port: parseNumber(process.env.QUEUE_PORT, 6379),
  prefix: process.env.QUEUE_PREFIX ?? 'backend-foundation',
  defaultJobAttempts: parseNumber(process.env.QUEUE_DEFAULT_JOB_ATTEMPTS, 3),
  removeOnComplete: parseNumber(process.env.QUEUE_REMOVE_ON_COMPLETE, 1000),
}));

export type QueueConfig = ConfigType<typeof queueConfig>;

export default queueConfig;

