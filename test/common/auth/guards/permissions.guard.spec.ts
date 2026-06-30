import 'reflect-metadata';
import assert from 'node:assert/strict';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { test } from 'node:test';
import {
  PERMISSION_MATCH_MODE_KEY,
  PERMISSIONS_KEY,
} from '../../../../src/common/auth/constants/auth.constants';
import { PermissionMatchMode } from '../../../../src/common/auth/enums/permission-match-mode.enum';
import { PermissionsGuard } from '../../../../src/common/auth/guards/permissions.guard';
import { createAuthenticatedUser } from '../../../support/request-context.fixture';

function createExecutionContext(userPermissions: string[]) {
  const handler = () => undefined;
  class TestController {}

  return {
    handler,
    controller: TestController,
    context: {
      getHandler: () => handler,
      getClass: () => TestController,
      switchToHttp: () => ({
        getRequest: () => ({
          user: createAuthenticatedUser({
            permissions: userPermissions,
          }),
        }),
      }),
    },
  };
}

test('PermissionsGuard allows access when every required permission is present', () => {
  const { handler, controller, context } = createExecutionContext([
    'users.manage',
    'roles.manage',
  ]);
  const guard = new PermissionsGuard(new Reflector());

  Reflect.defineMetadata(
    PERMISSIONS_KEY,
    ['users.manage', 'roles.manage'],
    handler,
  );
  Reflect.defineMetadata(
    PERMISSION_MATCH_MODE_KEY,
    PermissionMatchMode.All,
    handler,
  );

  assert.equal(guard.canActivate(context as never), true);
  Reflect.deleteMetadata(PERMISSIONS_KEY, handler);
  Reflect.deleteMetadata(PERMISSION_MATCH_MODE_KEY, handler);
  Reflect.deleteMetadata(PERMISSIONS_KEY, controller);
  Reflect.deleteMetadata(PERMISSION_MATCH_MODE_KEY, controller);
});

test('PermissionsGuard supports any-of permission checks', () => {
  const { handler, controller, context } = createExecutionContext([
    'users.manage',
  ]);
  const guard = new PermissionsGuard(new Reflector());

  Reflect.defineMetadata(
    PERMISSIONS_KEY,
    ['users.manage', 'roles.manage'],
    handler,
  );
  Reflect.defineMetadata(
    PERMISSION_MATCH_MODE_KEY,
    PermissionMatchMode.Any,
    handler,
  );

  assert.equal(guard.canActivate(context as never), true);
  Reflect.deleteMetadata(PERMISSIONS_KEY, handler);
  Reflect.deleteMetadata(PERMISSION_MATCH_MODE_KEY, handler);
  Reflect.deleteMetadata(PERMISSIONS_KEY, controller);
  Reflect.deleteMetadata(PERMISSION_MATCH_MODE_KEY, controller);
});

test('PermissionsGuard rejects access when required permissions are missing', () => {
  const { handler, controller, context } = createExecutionContext([
    'users.read',
  ]);
  const guard = new PermissionsGuard(new Reflector());

  Reflect.defineMetadata(PERMISSIONS_KEY, ['users.manage'], handler);

  assert.throws(
    () => guard.canActivate(context as never),
    (error: unknown) => {
      assert.ok(error instanceof ForbiddenException);
      assert.equal(
        error.message,
        'You do not have the required permission to access this resource.',
      );
      return true;
    },
  );

  Reflect.deleteMetadata(PERMISSIONS_KEY, handler);
  Reflect.deleteMetadata(PERMISSIONS_KEY, controller);
});
