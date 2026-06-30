export interface ApiErrorMeta {
  timestamp: string;
  path: string;
  method: string;
  statusCode: number;
  requestId: string | null;
  correlationId: string | null;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
  meta: ApiErrorMeta;
}
