import { Transform, Type, plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  validateSync,
} from 'class-validator';

enum NodeEnvironment {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

enum CacheDriver {
  Memory = 'memory',
  Redis = 'redis',
}

function toBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number') {
    return value === 1;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }

  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
}

class EnvironmentVariables {
  @IsOptional()
  @IsEnum(NodeEnvironment)
  NODE_ENV?: NodeEnvironment;

  @IsOptional()
  @IsString()
  APP_NAME?: string;

  @IsOptional()
  @IsString()
  APP_HOST?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT?: number;

  @IsOptional()
  @IsString()
  API_PREFIX?: string;

  @IsOptional()
  @IsIn(['error', 'warn', 'log', 'debug', 'verbose'])
  APP_LOG_LEVEL?: 'error' | 'warn' | 'log' | 'debug' | 'verbose';

  @IsOptional()
  @IsString()
  SWAGGER_PATH?: string;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  SWAGGER_ENABLED?: boolean;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  CORS_ENABLED?: boolean;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  CORS_CREDENTIALS?: boolean;

  @IsOptional()
  @IsString()
  CORS_ALLOWED_ORIGINS?: string;

  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT!: number;

  @IsOptional()
  @IsString()
  DB_DATABASE?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  DB_NAME?: string;

  @IsOptional()
  @IsString()
  DB_USERNAME?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  DB_USER?: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  DB_SYNCHRONIZE?: boolean;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  DB_LOGGING?: boolean;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  DB_MIGRATIONS_RUN?: boolean;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  DB_SSL_ENABLED?: boolean;

  @IsOptional()
  @IsString()
  DB_MIGRATIONS_TABLE?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  DB_POOL_MAX?: number;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_TTL!: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_TTL!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  JWT_REFRESH_ROTATION_GRACE_SECONDS?: number;

  @IsOptional()
  @IsString()
  JWT_ISSUER?: string;

  @IsOptional()
  @IsString()
  JWT_AUDIENCE?: string;

  @IsOptional()
  @IsString()
  JWT_ACCESS_COOKIE_NAME?: string;

  @IsOptional()
  @IsString()
  JWT_REFRESH_COOKIE_NAME?: string;

  @IsOptional()
  @IsString()
  COOKIE_DOMAIN?: string;

  @IsOptional()
  @IsString()
  COOKIE_PATH?: string;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  COOKIE_SECURE?: boolean;

  @IsOptional()
  @IsIn(['lax', 'strict', 'none'])
  COOKIE_SAME_SITE?: 'lax' | 'strict' | 'none';

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  CACHE_ENABLED?: boolean;

  @IsOptional()
  @IsEnum(CacheDriver)
  CACHE_DRIVER?: CacheDriver;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  CACHE_TTL_SECONDS?: number;

  @IsOptional()
  @IsString()
  CACHE_KEY_PREFIX?: string;

  @ValidateIf(
    (environment) =>
      environment.CACHE_ENABLED === true &&
      environment.CACHE_DRIVER === CacheDriver.Redis,
  )
  @IsString()
  @IsNotEmpty()
  CACHE_HOST?: string;

  @ValidateIf(
    (environment) =>
      environment.CACHE_ENABLED === true &&
      environment.CACHE_DRIVER === CacheDriver.Redis,
  )
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  CACHE_PORT?: number;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  QUEUE_ENABLED?: boolean;

  @IsOptional()
  @IsString()
  QUEUE_PREFIX?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  QUEUE_DEFAULT_JOB_ATTEMPTS?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  QUEUE_REMOVE_ON_COMPLETE?: number;

  @ValidateIf((environment) => environment.QUEUE_ENABLED === true)
  @IsString()
  @IsNotEmpty()
  QUEUE_HOST?: string;

  @ValidateIf((environment) => environment.QUEUE_ENABLED === true)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  QUEUE_PORT?: number;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length === 0) {
    if (
      [validatedConfig.DB_DATABASE, validatedConfig.DB_NAME].every(
        (value) => value === undefined || value.trim() === '',
      )
    ) {
      throw new Error(
        'Environment validation failed: either DB_DATABASE or DB_NAME must be provided',
      );
    }

    if (
      [validatedConfig.DB_USERNAME, validatedConfig.DB_USER].every(
        (value) => value === undefined || value.trim() === '',
      )
    ) {
      throw new Error(
        'Environment validation failed: either DB_USERNAME or DB_USER must be provided',
      );
    }

    if (
      validatedConfig.CORS_CREDENTIALS === true &&
      validatedConfig.CORS_ALLOWED_ORIGINS?.trim() === '*'
    ) {
      throw new Error(
        "Environment validation failed: CORS_ALLOWED_ORIGINS cannot be '*' when CORS_CREDENTIALS is true",
      );
    }

    if (
      validatedConfig.COOKIE_SAME_SITE === 'none' &&
      validatedConfig.COOKIE_SECURE !== true
    ) {
      throw new Error(
        "Environment validation failed: COOKIE_SECURE must be true when COOKIE_SAME_SITE is 'none'",
      );
    }

    return validatedConfig;
  }

  const messages = errors.flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

  throw new Error(`Environment validation failed: ${messages.join(', ')}`);
}
