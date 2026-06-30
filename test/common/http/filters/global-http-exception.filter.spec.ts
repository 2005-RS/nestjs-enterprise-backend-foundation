import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HttpStatus } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { GlobalHttpExceptionFilter } from '../../../../src/common/http/filters/global-http-exception.filter';

function createHttpContextHost() {
  let statusCode = HttpStatus.OK;
  let responseBody: unknown;

  const request = {
    method: 'POST',
    originalUrl: '/api/auth/login',
    url: '/api/auth/login',
    headers: {
      'x-request-id': 'req-test-1',
      'x-correlation-id': 'corr-test-1',
    },
  };
  const response = {
    locals: {},
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      responseBody = body;
      return this;
    },
  };
  const host = {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  };

  return {
    host,
    readStatusCode: () => statusCode,
    readResponseBody: () => responseBody,
  };
}

test('GlobalHttpExceptionFilter maps duplicate database errors to 409', () => {
  const filter = new GlobalHttpExceptionFilter({
    errorWithMetadata: () => undefined,
  } as never);
  const { host, readResponseBody, readStatusCode } =
    createHttpContextHost();

  filter.catch(
    new QueryFailedError('INSERT INTO users', [], {
      code: 'ER_DUP_ENTRY',
    } as never),
    host as never,
  );

  const responseBody = readResponseBody() as {
    error: { code: string; message: string };
    meta: {
      requestId: string | null;
      correlationId: string | null;
      statusCode: number;
    };
  };

  assert.equal(readStatusCode(), HttpStatus.CONFLICT);
  assert.equal(responseBody.error.code, 'resource_conflict');
  assert.equal(
    responseBody.error.message,
    'A resource with the same unique value already exists.',
  );
  assert.equal(responseBody.meta.requestId, 'req-test-1');
  assert.equal(responseBody.meta.correlationId, 'corr-test-1');
  assert.equal(responseBody.meta.statusCode, HttpStatus.CONFLICT);
});

test('GlobalHttpExceptionFilter hides unexpected internal error details', () => {
  const filter = new GlobalHttpExceptionFilter({
    errorWithMetadata: () => undefined,
  } as never);
  const { host, readResponseBody, readStatusCode } =
    createHttpContextHost();

  filter.catch(
    new Error('sql syntax error near passwordHash'),
    host as never,
  );

  const responseBody = readResponseBody() as {
    error: { code: string; message: string };
  };

  assert.equal(readStatusCode(), HttpStatus.INTERNAL_SERVER_ERROR);
  assert.equal(responseBody.error.code, 'internal_server_error');
  assert.equal(
    responseBody.error.message,
    'An unexpected error occurred.',
  );
  assert.equal(
    JSON.stringify(responseBody).includes('passwordHash'),
    false,
  );
});
