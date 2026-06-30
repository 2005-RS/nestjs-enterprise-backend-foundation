export interface ActorRequestContext {
  actorUserId: string | null;
  requestId: string | null;
  correlationId: string | null;
  ip: string | null;
  userAgent: string | null;
}
