import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  DatabaseHealthCheckResult,
  DatabaseHealthIndicator,
} from '../../application/services/database-health-indicator';

@Injectable()
export class TypeOrmDatabaseHealthIndicator extends DatabaseHealthIndicator {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  async ping(): Promise<DatabaseHealthCheckResult> {
    const startedAt = Date.now();

    try {
      await this.dataSource.query('SELECT 1');

      return {
        status: 'up',
        latencyMs: Math.max(Date.now() - startedAt, 0),
      };
    } catch {
      return {
        status: 'down',
        latencyMs: Math.max(Date.now() - startedAt, 0),
        message: 'Database connectivity check failed.',
      };
    }
  }
}
