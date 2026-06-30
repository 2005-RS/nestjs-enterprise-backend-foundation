import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastValueFrom, of } from 'rxjs';
import { HttpLoggingInterceptor } from '../../../src/common/observability/interceptors/http-logging.interceptor';
import { HttpRequestLogEntry } from '../../../src/common/observability/interfaces/http-request-log-entry.interface';

test('HttpLoggingInterceptor writes a structured request trace', async () => {
  const requestLogs: HttpRequestLogEntry[] = [];
  const interceptor = new HttpLoggingInterceptor({
    logHttpRequest(entry: HttpRequestLogEntry): void {
      requestLogs.push(entry);
    },
  } as never);
  const startedAt = Date.now() - 25;
  const request = {
    method: 'GET',
    originalUrl: '/api/users/me',
    url: '/api/users/me',
    ip: '127.0.0.1',
    headers: {
      'user-agent': 'node-test',
    },
    user: {
      id: 'user-1',
    },
  };
  const response = {
    statusCode: 200,
    locals: {
      requestTracingContext: {
        requestId: 'req-1',
        correlationId: 'corr-1',
        startedAt,
      },
    },
  };
  const executionContext = {
    getType: () => 'http',
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  };

  await lastValueFrom(
    interceptor.intercept(executionContext as never, {
      handle: () => of({ ok: true }),
    } as never),
  );

  assert.equal(requestLogs.length, 1);
  assert.equal(requestLogs[0]?.requestId, 'req-1');
  assert.equal(requestLogs[0]?.correlationId, 'corr-1');
  assert.equal(requestLogs[0]?.actorUserId, 'user-1');
  assert.equal(requestLogs[0]?.path, '/api/users/me');
  assert.equal(requestLogs[0]?.statusCode, 200);
  assert.equal(requestLogs[0]?.userAgent, 'node-test');
  assert.ok((requestLogs[0]?.durationMs ?? 0) >= 0);
});
