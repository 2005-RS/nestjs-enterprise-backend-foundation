import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActorRequestContext } from '../../../../src/common/application/interfaces/actor-request-context.interface';
import { RoleRepositoryRecord } from '../../../../src/modules/roles/application/repositories/role.repository';
import { UserRepositoryRecord } from '../../../../src/modules/users/application/repositories/user.repository';
import { UserRoleManagementService } from '../../../../src/modules/users/application/services/user-role-management.service';
import { UserStatus } from '../../../../src/modules/users/domain/enums/user-status.enum';

function createActorContext(): ActorRequestContext {
  return {
    actorUserId: 'admin-user-id',
    requestId: 'req-identity-2',
    correlationId: 'corr-identity-2',
    ip: '127.0.0.1',
    userAgent: 'node-test',
  };
}

function createUserRecord(): UserRepositoryRecord {
  return {
    id: '88237146-8d6d-4a53-9cf4-3b77a9d7e35c',
    email: 'person@example.com',
    status: UserStatus.Active,
    tokenVersion: 1,
    createdAt: new Date('2026-06-29T00:00:00.000Z'),
    updatedAt: new Date('2026-06-29T00:00:00.000Z'),
    deletedAt: null,
  };
}

function createRoleRecord(): RoleRepositoryRecord {
  return {
    id: '6e63bf9c-9bdb-40da-9fe6-d438d49ec2c3',
    code: 'platform-admin',
    name: 'Platform Admin',
    description: 'Administrative role',
    createdAt: new Date('2026-06-29T00:00:00.000Z'),
    updatedAt: new Date('2026-06-29T00:00:00.000Z'),
    deletedAt: null,
  };
}

test('UserRoleManagementService rejects duplicate role assignments', async () => {
  const service = new UserRoleManagementService(
    {
      async findById(): Promise<UserRepositoryRecord> {
        return createUserRecord();
      },
    } as never,
    {
      async findById(): Promise<RoleRepositoryRecord> {
        return createRoleRecord();
      },
    } as never,
    {
      async findByUserIdAndRoleId() {
        return {
          id: 'eecdf4c7-9053-4991-8f95-cfdc29933e6b',
          userId: createUserRecord().id,
          roleId: createRoleRecord().id,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        };
      },
    } as never,
    {} as never,
  );

  await assert.rejects(
    async () =>
      service.assignRole(
        createUserRecord().id,
        createRoleRecord().id,
        createActorContext(),
      ),
    (error: unknown) => {
      assert.equal(
        (error as Error).message,
        'The role is already assigned to the user.',
      );
      return true;
    },
  );
});

test('UserRoleManagementService rejects removal of a non-existing role assignment', async () => {
  const service = new UserRoleManagementService(
    {
      async findById(): Promise<UserRepositoryRecord> {
        return createUserRecord();
      },
    } as never,
    {
      async findById(): Promise<RoleRepositoryRecord> {
        return createRoleRecord();
      },
    } as never,
    {
      async findByUserIdAndRoleId() {
        return null;
      },
    } as never,
    {} as never,
  );

  await assert.rejects(
    async () =>
      service.removeRole(
        createUserRecord().id,
        createRoleRecord().id,
        createActorContext(),
      ),
    (error: unknown) => {
      assert.equal(
        (error as Error).message,
        'The role assignment was not found.',
      );
      return true;
    },
  );
});
