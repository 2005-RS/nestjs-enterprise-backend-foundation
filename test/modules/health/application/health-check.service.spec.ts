import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DatabaseHealthIndicator,
  DatabaseHealthCheckResult,
} from '../../../../src/modules/health/application/services/database-health-indicator';
import { HealthCheckService } from '../../../../src/modules/health/application/services/health-check.service';

class FakeDatabaseHealthIndicator extends DatabaseHealthIndicator {
  constructor(
    private readonly result: DatabaseHealthCheckResult,
  ) {
    super();
  }

  async ping(): Promise<DatabaseHealthCheckResult> {
    return this.result;
  }
}

test('HealthCheckService reports ok when the database is reachable', async () => {
  const healthCheckService = new HealthCheckService(
    new FakeDatabaseHealthIndicator({
      status: 'up',
      latencyMs: 12,
    }),
  );

  const result = await healthCheckService.check();

  assert.equal(result.status, 'ok');
  assert.equal(result.checks.database.status, 'up');
  assert.equal(result.checks.database.latencyMs, 12);
});

test('HealthCheckService reports error when the database is unreachable', async () => {
  const healthCheckService = new HealthCheckService(
    new FakeDatabaseHealthIndicator({
      status: 'down',
      latencyMs: 37,
      message: 'Database connectivity check failed.',
    }),
  );

  const result = await healthCheckService.check();

  assert.equal(result.status, 'error');
  assert.equal(result.checks.database.status, 'down');
  assert.equal(
    result.checks.database.message,
    'Database connectivity check failed.',
  );
});
