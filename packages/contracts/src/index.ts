export const API_VERSION = "v1" as const;
export const API_PREFIX = "/api/v1" as const;

export const ROLES = ["STUDENT", "MENTOR", "MODERATOR", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export type ActorStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";

export type ResourceVisibility =
  | "PRIVATE"
  | "MODULE_SHARED"
  | "LINK_RESTRICTED";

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

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface LiveHealthResponse {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
}

export interface DatabaseHealthStatus {
  status: "up" | "down" | "unconfigured";
  pgvectorEnabled: boolean;
  latencyMs?: number;
  error?: string;
}

export interface RedisHealthStatus {
  status: "up" | "down" | "unconfigured";
  latencyMs?: number;
  error?: string;
}

export interface ReadinessResponse {
  status: "ready" | "degraded";
  service: string;
  environment: string;
  timestamp: string;
  dependencies: {
    database: DatabaseHealthStatus;
    redis: RedisHealthStatus;
  };
}
