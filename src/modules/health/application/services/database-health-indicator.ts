export interface DatabaseHealthCheckResult {
  status: 'up' | 'down';
  latencyMs: number;
  message?: string;
}

export abstract class DatabaseHealthIndicator {
  abstract ping(): Promise<DatabaseHealthCheckResult>;
}
