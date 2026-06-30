import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApplicationTransactionContext } from '../../../../src/common/application/transactions/application-transaction-context.interface';
import { RevokeActiveRefreshTokensByUserIdRepositoryPayload } from '../../../../src/modules/auth/application/repositories/refresh-token.repository';
import { UserRepositoryRecord } from '../../../../src/modules/users/application/repositories/user.repository';
import { UsersManagementService } from '../../../../src/modules/users/application/services/users-management.service';
import { UserStatus } from '../../../../src/modules/users/domain/enums/user-status.enum';
import { FakeApplicationTransactionManager } from '../../../support/fake-application-transaction-manager';
import { createActorRequestContext } from '../../../support/request-context.fixture';

function createUserRecord(
  overrides: Partial<UserRepositoryRecord> = {},
): UserRepositoryRecord {
  return {
    id: 'b6e8ea5f-c843-4387-85a1-38e4570e3ae7',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    status: UserStatus.Active,
    tokenVersion: 2,
    createdAt: new Date('2026-06-29T00:00:00.000Z'),
    updatedAt: new Date('2026-06-29T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

test('UsersManagementService rejects duplicate user email creation', async () => {
  let receivedFindByEmailOptions: { withDeleted?: boolean } | undefined;

  const service = new UsersManagementService(
    {
      async findByEmail(
        _email: string,
        options?: { withDeleted?: boolean },
      ): Promise<UserRepositoryRecord> {
        receivedFindByEmailOptions = options;
        return createUserRecord();
      },
    } as never,
    {} as never,
    {} as never,
    new FakeApplicationTransactionManager(),
    {} as never,
  );

  await assert.rejects(
    async () =>
      service.createUser(
        {
          email: 'user@example.com',
          password: 'ChangeMe123!',
        },
        createActorRequestContext(),
      ),
    (error: unknown) => {
      assert.equal(
        (error as Error).message,
        'A user with the same email already exists.',
      );
      return true;
    },
  );

  assert.deepEqual(receivedFindByEmailOptions, {
    withDeleted: true,
  });
});

test('UsersManagementService deactivates a user inside an application transaction and revokes active sessions', async () => {
  let findByIdCallCount = 0;
  let capturedTransactionContext:
    | ApplicationTransactionContext
    | undefined;
  let accessStatePayload:
    | {
        userId: string;
        status: UserStatus;
        tokenVersion: number;
      }
    | undefined;
  let revokePayload:
    | RevokeActiveRefreshTokensByUserIdRepositoryPayload
    | undefined;
  let publishedEvent:
    | {
        type: string;
        userId: string;
        email: string;
      }
    | undefined;
  const transactionManager = new FakeApplicationTransactionManager();

  const originalUser = createUserRecord({
    id: '5bd56d54-d9bf-46ad-a8a0-58e9f104e482',
    email: 'inactive-me@example.com',
    status: UserStatus.Active,
    tokenVersion: 4,
  });
  const updatedUser = createUserRecord({
    ...originalUser,
    status: UserStatus.Inactive,
    tokenVersion: 5,
    updatedAt: new Date('2026-06-29T01:00:00.000Z'),
  });
  const context = createActorRequestContext();

  const service = new UsersManagementService(
    {
      async findById(): Promise<UserRepositoryRecord> {
        findByIdCallCount += 1;
        return findByIdCallCount === 1 ? originalUser : updatedUser;
      },
      async updateAccessState(
        userId: string,
        payload: { status: UserStatus; tokenVersion: number },
        transactionContext?: ApplicationTransactionContext,
      ): Promise<void> {
        capturedTransactionContext = transactionContext;
        accessStatePayload = {
          userId,
          status: payload.status,
          tokenVersion: payload.tokenVersion,
        };
      },
    } as never,
    {} as never,
    {
      async revokeActiveByUserId(
        payload: RevokeActiveRefreshTokensByUserIdRepositoryPayload,
        transactionContext?: ApplicationTransactionContext,
      ): Promise<void> {
        capturedTransactionContext = transactionContext;
        revokePayload = payload;
      },
    } as never,
    transactionManager,
    {
      async publish(event: {
        type: string;
        userId: string;
        email: string;
      }) {
        publishedEvent = event;
      },
    } as never,
  );

  const result = await service.deactivateUser(originalUser.id, context);

  assert.equal(transactionManager.calls, 1);
  assert.equal(capturedTransactionContext?.transactionId, 'tx-1');
  assert.deepEqual(accessStatePayload, {
    userId: originalUser.id,
    status: UserStatus.Inactive,
    tokenVersion: 5,
  });
  assert.equal(revokePayload?.userId, originalUser.id);
  assert.equal(revokePayload?.revokedIp, context.ip);
  assert.equal(revokePayload?.revokedUserAgent, context.userAgent);
  assert.equal(revokePayload?.revokedReason, 'user-deactivated');
  assert.ok(revokePayload?.revokedAt instanceof Date);
  assert.equal(result.id, originalUser.id);
  assert.equal(result.status, UserStatus.Inactive);
  assert.equal(result.tokenVersion, 5);
  assert.equal(publishedEvent?.type, 'user.deactivated');
  assert.equal(publishedEvent?.userId, originalUser.id);
  assert.equal(publishedEvent?.email, originalUser.email);
});

test('UsersManagementService rejects activation of an already active user', async () => {
  const service = new UsersManagementService(
    {
      async findById(): Promise<UserRepositoryRecord> {
        return createUserRecord({
          status: UserStatus.Active,
        });
      },
    } as never,
    {} as never,
    {} as never,
    new FakeApplicationTransactionManager(),
    {} as never,
  );

  await assert.rejects(
    async () =>
      service.activateUser(
        '3dbec4fe-3f01-4956-995d-5ef5f0d7d576',
        createActorRequestContext(),
      ),
    (error: unknown) => {
      assert.equal((error as Error).message, 'User is already active.');
      return true;
    },
  );
});
