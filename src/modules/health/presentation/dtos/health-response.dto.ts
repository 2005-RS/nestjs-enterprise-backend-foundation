import { HealthCheckResult } from '../../application/services/health-check.service';

export class HealthResponseDto {
  status!: 'ok' | 'error';
  timestamp!: string;
  checks!: {
    database: {
      status: 'up' | 'down';
      latencyMs: number;
      message?: string;
    };
  };

  static fromResult(result: HealthCheckResult): HealthResponseDto {
    return {
      status: result.status,
      timestamp: result.timestamp,
      checks: {
        database: {
          status: result.checks.database.status,
          latencyMs: result.checks.database.latencyMs,
          ...(result.checks.database.message
            ? { message: result.checks.database.message }
            : {}),
        },
      },
    };
  }
}
