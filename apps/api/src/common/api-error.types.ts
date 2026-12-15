export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiFieldError {
  field: string;
  constraints: string[];
}

export interface ApiHttpExceptionPayload {
  code?: ApiErrorCode;
  message?: string | string[];
  details?: ApiFieldError[];
}

export interface ApiErrorEnvelope {
  error: {
    code: ApiErrorCode;
    message: string;
    statusCode: number;
    requestId: string;
    timestamp: string;
    path: string;
    details?: ApiFieldError[];
  };
}
