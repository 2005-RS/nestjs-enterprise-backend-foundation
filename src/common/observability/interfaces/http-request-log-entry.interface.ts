export interface HttpRequestLogEntry {
  requestId: string | null;
  correlationId: string | null;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  ipAddress: string | null;
  userAgent: string | null;
  actorUserId: string | null;
}
