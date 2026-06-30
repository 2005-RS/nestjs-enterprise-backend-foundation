import { Module } from '@nestjs/common';
import { DatabaseHealthIndicator } from '../application/services/database-health-indicator';
import { TypeOrmDatabaseHealthIndicator } from './services/typeorm-database-health-indicator.service';

@Module({
  providers: [
    TypeOrmDatabaseHealthIndicator,
    {
      provide: DatabaseHealthIndicator,
      useExisting: TypeOrmDatabaseHealthIndicator,
    },
  ],
  exports: [DatabaseHealthIndicator],
})
export class HealthInfrastructureModule {}
