export interface AuthenticationEventContext {
  requestId: string | null;
  correlationId: string | null;
  ip: string | null;
  userAgent: string | null;
}

interface BaseAuthenticationEvent {
  occurredAt: Date;
  context: AuthenticationEventContext;
}

export interface AuthenticationLoginSucceededEvent
  extends BaseAuthenticationEvent {
  type: 'auth.login.succeeded';
  userId: string;
  email: string;
}

export interface AuthenticationLoginFailedEvent
  extends BaseAuthenticationEvent {
  type: 'auth.login.failed';
  email: string;
  reason: string;
}

export interface AuthenticationRefreshSucceededEvent
  extends BaseAuthenticationEvent {
  type: 'auth.refresh.succeeded';
  userId: string;
  email: string;
}

export interface AuthenticationRefreshFailedEvent
  extends BaseAuthenticationEvent {
  type: 'auth.refresh.failed';
  userId: string | null;
  reason: string;
}

export type AuthenticationEvent =
  | AuthenticationLoginSucceededEvent
  | AuthenticationLoginFailedEvent
  | AuthenticationRefreshSucceededEvent
  | AuthenticationRefreshFailedEvent;
