import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { GlobalHttpExceptionFilter } from './common/http/filters/global-http-exception.filter';
import { ObservabilityCommonModule } from './common/observability/observability-common.module';
import { RequestTracingMiddleware } from './common/observability/middlewares/request-tracing.middleware';
import appConfig from './config/app.config';
import authConfig from './config/auth.config';
import cacheConfig from './config/cache.config';
import databaseConfig from './config/database.config';
import { validateEnvironment } from './config/env.validation';
import queueConfig from './config/queue.config';
import { DatabaseModule } from './infrastructure/database/database.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RolesModule } from './modules/roles/roles.module';
import { UsersModule } from './modules/users/users.module';

const nodeEnvironment = process.env.NODE_ENV ?? 'development';
const envFilePath = [
  `.env.${nodeEnvironment}.local`,
  '.env.local',
  `.env.${nodeEnvironment}`,
  '.env',
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      envFilePath,
      load: [appConfig, authConfig, databaseConfig, cacheConfig, queueConfig],
      validate: validateEnvironment,
    }),
    ObservabilityCommonModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    AuditModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalHttpExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestTracingMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
