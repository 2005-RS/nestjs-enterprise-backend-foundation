import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActorRequestContext } from '../../../../src/common/application/interfaces/actor-request-context.interface';
import { RolesController } from '../../../../src/modules/roles/presentation/controllers/roles.controller';
import {
  createAuthenticatedUser,
  createHttpRequestFixture,
} from '../../../support/request-context.fixture';

test('RolesController assignPermissionToRole forwards context and maps the permission response', async () => {
  let capturedArgs:
    | {
        roleId: string;
        permissionId: string;
        actorUserId: string | null;
      }
    | undefined;

  const controller = new RolesController({
    async assignPermission(
      roleId: string,
      permissionId: string,
      context: ActorRequestContext,
    ) {
      capturedArgs = {
        roleId,
        permissionId,
        actorUserId: context.actorUserId,
      };
      return {
        id: permissionId,
        code: 'users.manage',
        name: 'Manage Users',
        description: 'Allows user management',
      };
    },
  } as never);

  const response = await controller.assignPermissionToRole(
    '2fb4543d-1a14-45d0-ae83-c303a4b468fc',
    'd870e3dc-c9dc-4f45-b651-9b9d96eb4cd8',
    createAuthenticatedUser(),
    createHttpRequestFixture() as never,
  );

  assert.deepEqual(capturedArgs, {
    roleId: '2fb4543d-1a14-45d0-ae83-c303a4b468fc',
    permissionId: 'd870e3dc-c9dc-4f45-b651-9b9d96eb4cd8',
    actorUserId: createAuthenticatedUser().id,
  });
  assert.equal(response.code, 'users.manage');
  assert.equal(response.name, 'Manage Users');
});

test('RolesController listPermissionsForRole maps application results', async () => {
  const controller = new RolesController({
    async listPermissions() {
      return [
        {
          id: 'f0af9f35-79f7-49c0-8d3b-2726506dd7f5',
          code: 'roles.manage',
          name: 'Manage Roles',
          description: 'Allows role management',
        },
      ];
    },
  } as never);

  const response = await controller.listPermissionsForRole(
    '73ea0de7-cdb7-4ae5-90e2-7467ebcd02d7',
  );

  assert.equal(response.length, 1);
  assert.equal(response[0]?.code, 'roles.manage');
  assert.equal(response[0]?.name, 'Manage Roles');
});
