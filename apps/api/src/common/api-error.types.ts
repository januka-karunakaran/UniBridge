import type {
  ApiErrorCode,
  ApiErrorEnvelope,
  ApiFieldError,
} from "@unibridge/contracts";

export type { ApiErrorCode, ApiErrorEnvelope, ApiFieldError };

export interface ApiHttpExceptionPayload {
  code?: ApiErrorCode;
  message?: string | string[];
  details?: ApiFieldError[];
}
