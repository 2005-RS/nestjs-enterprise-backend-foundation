import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationTransactionManager } from '../../common/application/transactions/application-transaction-manager';
import { ObservabilityCommonModule } from '../../common/observability/observability-common.module';
import { DatabaseConfig } from '../../config/database.config';
import { TypeOrmApplicationTransactionManager } from './transactions/typeorm-application-transaction-manager';
import { buildTypeOrmOptions } from './typeorm.config';

@Module({
  imports: [
    ObservabilityCommonModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const database =
          configService.getOrThrow<DatabaseConfig>('database');

        return buildTypeOrmOptions(database);
      },
    }),
  ],
  providers: [
    TypeOrmApplicationTransactionManager,
    {
      provide: ApplicationTransactionManager,
      useExisting: TypeOrmApplicationTransactionManager,
    },
  ],
  exports: [ApplicationTransactionManager],
})
export class DatabaseModule {}
