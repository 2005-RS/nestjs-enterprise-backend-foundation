import { Injectable } from '@nestjs/common';
import {
  DatabaseHealthCheckResult,
  DatabaseHealthIndicator,
} from './database-health-indicator';

export interface HealthCheckResult {
  status: 'ok' | 'error';
  timestamp: string;
  checks: {
    database: DatabaseHealthCheckResult;
  };
}

@Injectable()
export class HealthCheckService {
  constructor(
    private readonly databaseHealthIndicator: DatabaseHealthIndicator,
  ) {}

  async check(): Promise<HealthCheckResult> {
    const database = await this.databaseHealthIndicator.ping();

    return {
      status: database.status === 'up' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      checks: {
        database,
      },
    };
  }
}
