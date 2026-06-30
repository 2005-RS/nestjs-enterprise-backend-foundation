export interface RequestTracingContext {
  requestId: string;
  correlationId: string;
  startedAt: number;
}
