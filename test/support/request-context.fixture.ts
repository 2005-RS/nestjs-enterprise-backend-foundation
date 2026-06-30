import { ActorRequestContext } from '../../src/common/application/interfaces/actor-request-context.interface';
import { AuthenticatedUser } from '../../src/common/auth/interfaces/authenticated-user.interface';
import { UserStatus } from '../../src/modules/users/domain/enums/user-status.enum';

export function createActorRequestContext(
  overrides: Partial<ActorRequestContext> = {},
): ActorRequestContext {
  return {
    actorUserId: 'admin-user-id',
    requestId: 'req-test-1',
    correlationId: 'corr-test-1',
    ip: '127.0.0.1',
    userAgent: 'node-test',
    ...overrides,
  };
}

export function createAuthenticatedUser(
  overrides: Partial<AuthenticatedUser> = {},
): AuthenticatedUser {
  return {
    id: 'c0a8aa94-b53e-46fe-9129-978322593847',
    email: 'admin@example.com',
    status: UserStatus.Active,
    tokenVersion: 7,
    roles: ['platform-admin'],
    permissions: ['users.manage', 'roles.manage'],
    ...overrides,
  };
}

export function createHttpRequestFixture(
  overrides?: Partial<{
    headers: Record<string, string>;
    ip: string;
  }>,
) {
  return {
    headers: {
      'x-request-id': 'req-controller-1',
      'x-correlation-id': 'corr-controller-1',
      'user-agent': 'node-test',
      ...(overrides?.headers ?? {}),
    },
    ip: overrides?.ip ?? '127.0.0.1',
  };
}
