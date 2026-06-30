import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildOffsetPaginationMeta } from '../../../../src/common/application/contracts/pagination.contract';

test('buildOffsetPaginationMeta calculates navigation metadata for non-empty pages', () => {
  const meta = buildOffsetPaginationMeta(
    {
      page: 2,
      limit: 10,
    },
    45,
  );

  assert.deepEqual(meta, {
    page: 2,
    limit: 10,
    totalItems: 45,
    totalPages: 5,
    hasNextPage: true,
    hasPreviousPage: true,
  });
});

test('buildOffsetPaginationMeta handles empty result sets deterministically', () => {
  const meta = buildOffsetPaginationMeta(
    {
      page: 1,
      limit: 20,
    },
    0,
  );

  assert.deepEqual(meta, {
    page: 1,
    limit: 20,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
});
