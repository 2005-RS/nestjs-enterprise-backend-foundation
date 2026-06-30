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

function pickFirstDefined(
  ...values: Array<string | undefined>
): string | undefined {
  return values.find((value) => value !== undefined && value.trim() !== '');
}

export function buildDatabaseConfigFromEnv() {
  const username = pickFirstDefined(
    process.env.DB_USERNAME,
    process.env.DB_USER,
  );
  const database = pickFirstDefined(
    process.env.DB_DATABASE,
    process.env.DB_NAME,
  );

  return {
  type: 'mysql' as const,
  host: process.env.DB_HOST ?? '',
  port: parseNumber(process.env.DB_PORT, 3306),
  username: username ?? '',
  password: process.env.DB_PASSWORD ?? '',
  database: database ?? '',
  synchronize: parseBoolean(process.env.DB_SYNCHRONIZE, false),
  logging: parseBoolean(process.env.DB_LOGGING, false),
  migrationsRun: parseBoolean(process.env.DB_MIGRATIONS_RUN, false),
  migrationsTableName: process.env.DB_MIGRATIONS_TABLE ?? 'migrations',
  sslEnabled: parseBoolean(process.env.DB_SSL_ENABLED, false),
  pool: {
    max: parseNumber(process.env.DB_POOL_MAX, 10),
  },
  };
}

const databaseConfig = registerAs('database', buildDatabaseConfigFromEnv);

export type DatabaseConfig = ConfigType<typeof databaseConfig>;

export default databaseConfig;
