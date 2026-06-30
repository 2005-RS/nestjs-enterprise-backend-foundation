import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ActorRequestContext } from '../../../../src/common/application/interfaces/actor-request-context.interface';
import { UserStatus } from '../../../../src/modules/users/domain/enums/user-status.enum';
import { UsersController } from '../../../../src/modules/users/presentation/controllers/users.controller';
import {
  createAuthenticatedUser,
  createHttpRequestFixture,
} from '../../../support/request-context.fixture';

test('UsersController createUser delegates to the application service and maps the response', async () => {
  let capturedCommand:
    | {
        email: string;
        password: string;
      }
    | undefined;
  let capturedContext:
    | {
        actorUserId: string | null;
        requestId: string | null;
        correlationId: string | null;
        ip: string | null;
        userAgent: string | null;
      }
    | undefined;

  const controller = new UsersController(
    {} as never,
    {
      async createUser(
        command: {
          email: string;
          password: string;
        },
        context: ActorRequestContext,
      ) {
        capturedCommand = command;
        capturedContext = context;
        return {
          id: '4b40cc6d-a767-4452-a335-18f4ef4b2f4f',
          email: command.email,
          status: UserStatus.Pending,
          tokenVersion: 0,
          createdAt: new Date('2026-06-29T02:00:00.000Z'),
          updatedAt: new Date('2026-06-29T02:00:00.000Z'),
        };
      },
    } as never,
    {} as never,
  );

  const response = await controller.createUser(
    {
      email: 'new.user@example.com',
      password: 'ChangeMe123!',
    },
    createAuthenticatedUser(),
    createHttpRequestFixture() as never,
  );

  assert.deepEqual(capturedCommand, {
    email: 'new.user@example.com',
    password: 'ChangeMe123!',
  });
  assert.deepEqual(capturedContext, {
    actorUserId: createAuthenticatedUser().id,
    requestId: 'req-controller-1',
    correlationId: 'corr-controller-1',
    ip: '127.0.0.1',
    userAgent: 'node-test',
  });
  assert.equal(response.email, 'new.user@example.com');
  assert.equal(response.status, UserStatus.Pending);
  assert.equal(response.createdAt, '2026-06-29T02:00:00.000Z');
});

test('UsersController listUsers maps paginated application results', async () => {
  const controller = new UsersController(
    {} as never,
    {
      async listUsers() {
        return {
          items: [
            {
              id: 'e1d99d37-a4d4-4925-a20f-c7320d0d599f',
              email: 'first@example.com',
              status: UserStatus.Active,
              tokenVersion: 1,
              createdAt: new Date('2026-06-29T00:00:00.000Z'),
              updatedAt: new Date('2026-06-29T00:30:00.000Z'),
            },
          ],
          meta: {
            page: 2,
            limit: 10,
            totalItems: 21,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: true,
          },
        };
      },
    } as never,
    {} as never,
  );

  const response = await controller.listUsers({
    page: 2,
    limit: 10,
  });

  assert.equal(response.items.length, 1);
  assert.equal(response.items[0]?.email, 'first@example.com');
  assert.deepEqual(response.meta, {
    page: 2,
    limit: 10,
    totalItems: 21,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: true,
  });
});

test('UsersController assignRoleToUser forwards actor context and maps the assigned role', async () => {
  let capturedArgs:
    | {
        userId: string;
        roleId: string;
        actorUserId: string | null;
      }
    | undefined;

  const controller = new UsersController(
    {} as never,
    {} as never,
    {
      async assignRole(
        userId: string,
        roleId: string,
        context: ActorRequestContext,
      ) {
        capturedArgs = {
          userId,
          roleId,
          actorUserId: context.actorUserId,
        };
        return {
          id: roleId,
          code: 'identity-admin',
          name: 'Identity Admin',
          description: 'Can manage identity state',
        };
      },
    } as never,
  );

  const response = await controller.assignRoleToUser(
    '88e4828d-2a43-4ef7-9b70-3d9890e3480d',
    '1bf75017-bdab-4a8a-b3dd-67f76c4d404f',
    createAuthenticatedUser(),
    createHttpRequestFixture() as never,
  );

  assert.deepEqual(capturedArgs, {
    userId: '88e4828d-2a43-4ef7-9b70-3d9890e3480d',
    roleId: '1bf75017-bdab-4a8a-b3dd-67f76c4d404f',
    actorUserId: createAuthenticatedUser().id,
  });
  assert.equal(response.code, 'identity-admin');
  assert.equal(response.name, 'Identity Admin');
});
