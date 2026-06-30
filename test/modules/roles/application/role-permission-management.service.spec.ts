import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActorRequestContext } from '../../../../src/common/application/interfaces/actor-request-context.interface';
import { PermissionRepositoryRecord } from '../../../../src/modules/permissions/application/repositories/permission.repository';
import { RoleRepositoryRecord } from '../../../../src/modules/roles/application/repositories/role.repository';
import { RolePermissionManagementService } from '../../../../src/modules/roles/application/services/role-permission-management.service';

function createActorContext(): ActorRequestContext {
  return {
    actorUserId: 'admin-user-id',
    requestId: 'req-identity-3',
    correlationId: 'corr-identity-3',
    ip: '127.0.0.1',
    userAgent: 'node-test',
  };
}

function createRoleRecord(): RoleRepositoryRecord {
  return {
    id: '87b0bc5d-4e18-4240-bd48-96be8d44bce6',
    code: 'identity-manager',
    name: 'Identity Manager',
    description: 'Can manage generic identity data',
    createdAt: new Date('2026-06-29T00:00:00.000Z'),
    updatedAt: new Date('2026-06-29T00:00:00.000Z'),
    deletedAt: null,
  };
}

function createPermissionRecord(): PermissionRepositoryRecord {
  return {
    id: '5efaf22f-2157-43cd-9ded-59ec4a4f92e2',
    code: 'users.manage',
    name: 'Manage Users',
    description: 'Allows user management',
    createdAt: new Date('2026-06-29T00:00:00.000Z'),
    updatedAt: new Date('2026-06-29T00:00:00.000Z'),
    deletedAt: null,
  };
}

test('RolePermissionManagementService rejects duplicate permission assignments', async () => {
  const service = new RolePermissionManagementService(
    {
      async findById(): Promise<RoleRepositoryRecord> {
        return createRoleRecord();
      },
    } as never,
    {
      async findById(): Promise<PermissionRepositoryRecord> {
        return createPermissionRecord();
      },
    } as never,
    {
      async findByRoleIdAndPermissionId() {
        return {
          id: '444e8655-f275-4d97-b9e2-1af49a39d14e',
          roleId: createRoleRecord().id,
          permissionId: createPermissionRecord().id,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        };
      },
    } as never,
    {} as never,
  );

  await assert.rejects(
    async () =>
      service.assignPermission(
        createRoleRecord().id,
        createPermissionRecord().id,
        createActorContext(),
      ),
    (error: unknown) => {
      assert.equal(
        (error as Error).message,
        'The permission is already assigned to the role.',
      );
      return true;
    },
  );
});

test('RolePermissionManagementService publishes events for successful permission assignments', async () => {
  let publishedEvent:
    | {
        type: string;
        roleId: string;
        permissionId: string;
        context: ActorRequestContext;
      }
    | undefined;

  const service = new RolePermissionManagementService(
    {
      async findById(): Promise<RoleRepositoryRecord> {
        return createRoleRecord();
      },
    } as never,
    {
      async findById(): Promise<PermissionRepositoryRecord> {
        return createPermissionRecord();
      },
    } as never,
    {
      async findByRoleIdAndPermissionId() {
        return null;
      },
      async save() {
        return {
          id: '5e17de6b-15d2-4951-ae46-23fb0890d6af',
          roleId: createRoleRecord().id,
          permissionId: createPermissionRecord().id,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        };
      },
    } as never,
    {
      async publish(event: {
        type: string;
        roleId: string;
        permissionId: string;
        context: ActorRequestContext;
      }) {
        publishedEvent = event;
      },
    } as never,
  );

  const result = await service.assignPermission(
    createRoleRecord().id,
    createPermissionRecord().id,
    createActorContext(),
  );

  assert.equal(result.id, createPermissionRecord().id);
  assert.equal(result.code, createPermissionRecord().code);
  assert.equal(publishedEvent?.type, 'role.permission_assigned');
  assert.equal(publishedEvent?.roleId, createRoleRecord().id);
  assert.equal(
    publishedEvent?.permissionId,
    createPermissionRecord().id,
  );
});
