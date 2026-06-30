import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CreateAuditLogRepositoryPayload } from '../../../../src/modules/audit/application/repositories/audit-log.repository';
import { AuditLogService } from '../../../../src/modules/audit/application/services/audit-log.service';
import { AuditLogOutcome } from '../../../../src/modules/audit/domain/enums/audit-log-outcome.enum';

test('AuditLogService recordBestEffort swallows persistence failures', async () => {
  let warningPayload:
    | {
        message: string;
        metadata: Record<string, unknown>;
        context: string;
      }
    | undefined;

  const auditLogService = new AuditLogService(
    {
      async create(): Promise<void> {
        throw new Error('database unavailable');
      },
    } as never,
    {
      warnWithMetadata(
        message: string,
        metadata: Record<string, unknown>,
        context: string,
      ): void {
        warningPayload = { message, metadata, context };
      },
    } as never,
    {
      getCurrent() {
        return null;
      },
    } as never,
  );

  await auditLogService.recordBestEffort({
    eventName: 'auth.login',
    resourceType: 'user',
    outcome: AuditLogOutcome.Failure,
  });

  assert.ok(warningPayload);
  assert.equal(warningPayload?.message, 'audit_log_persist_failed');
  assert.equal(warningPayload?.context, AuditLogService.name);
  assert.equal(
    warningPayload?.metadata.error,
    'database unavailable',
  );
});

test('AuditLogService fills missing request context fields from the accessor seam', async () => {
  let persistedPayload:
    | CreateAuditLogRepositoryPayload
    | undefined;

  const auditLogService = new AuditLogService(
    {
      async create(
        payload: CreateAuditLogRepositoryPayload,
      ): Promise<void> {
        persistedPayload = payload;
      },
    } as never,
    {} as never,
    {
      getCurrent() {
        return {
          actorUserId: 'actor-1',
          requestId: 'req-ctx-1',
          correlationId: 'corr-ctx-1',
          ip: '127.0.0.1',
          userAgent: 'node-test',
        };
      },
    } as never,
  );

  await auditLogService.record({
    eventName: 'users.create',
    resourceType: 'user',
    outcome: AuditLogOutcome.Success,
  });

  assert.deepEqual(persistedPayload, {
    actorUserId: 'actor-1',
    eventName: 'users.create',
    resourceType: 'user',
    resourceId: null,
    outcome: AuditLogOutcome.Success,
    source: null,
    requestId: 'req-ctx-1',
    correlationId: 'corr-ctx-1',
    ipAddress: '127.0.0.1',
    userAgent: 'node-test',
    metadata: null,
    occurredAt: persistedPayload?.occurredAt,
  });
  assert.ok(persistedPayload?.occurredAt instanceof Date);
});
