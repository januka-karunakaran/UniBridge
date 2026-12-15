import type {
  ApiErrorEnvelope,
  ApiFieldError,
  LiveHealthResponse,
  ReadinessResponse,
} from "@unibridge/contracts";

import { getPublicApiBaseUrl, normalizeApiBaseUrl } from "./env";

export type {
  ApiErrorEnvelope,
  ApiFieldError,
  LiveHealthResponse,
  ReadinessResponse,
};

interface LegacyErrorPayload {
  code?: string;
  message?: string;
  requestId?: string;
  details?: ApiFieldError[];
}

/**
 * Structured error returned by the typed UniBridge web API client.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;
  readonly details?: ApiFieldError[];

  constructor(options: {
    message: string;
    status: number;
    code?: string;
    requestId?: string;
    details?: ApiFieldError[];
  }) {
    super(options.message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? "API_ERROR";
    this.requestId = options.requestId;
    this.details = options.details;
  }
}

export interface ApiClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  getCsrfToken?: () => string | null | undefined;
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function buildRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function extractErrorPayload(parsed: unknown): LegacyErrorPayload {
  if (!parsed || typeof parsed !== "object") {
    return {};
  }
  const maybeEnvelope = parsed as Partial<ApiErrorEnvelope>;
  if (maybeEnvelope.error && typeof maybeEnvelope.error === "object") {
    return {
      code: maybeEnvelope.error.code,
      message: maybeEnvelope.error.message,
      requestId: maybeEnvelope.error.requestId,
      details: maybeEnvelope.error.details,
    };
  }
  return parsed as LegacyErrorPayload;
}

/**
 * Creates a cookie-aware typed API client targeting /api/v1 without storing
 * credentials in browser localStorage.
 */
export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = options.baseUrl
    ? normalizeApiBaseUrl(options.baseUrl)
    : getPublicApiBaseUrl();
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 15_000;

  async function request<T>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const method = (init.method ?? "GET").toUpperCase();
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (!headers.has("X-Request-Id")) {
      headers.set("X-Request-Id", buildRequestId());
    }
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (MUTATING_METHODS.has(method) && options.getCsrfToken) {
      const token = options.getCsrfToken();
      if (token) {
        headers.set("X-CSRF-Token", token);
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchFn(`${baseUrl}${normalizedPath}`, {
        ...init,
        method,
        headers,
        credentials: "include",
        signal: init.signal ?? controller.signal,
      });

      const contentType = response.headers.get("content-type") ?? "";
      const isJson = contentType.includes("application/json");
      const rawText = await response.text();
      let parsed: unknown = undefined;

      if (rawText.length > 0 && isJson) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          throw new ApiClientError({
            message: "Received malformed JSON response from API",
            status: response.status,
            code: "INVALID_JSON",
          });
        }
      }

      if (!response.ok) {
        const errPayload = extractErrorPayload(parsed);
        throw new ApiClientError({
          message:
            errPayload.message ??
            `API request failed with status ${response.status}`,
          status: response.status,
          code: errPayload.code ?? "HTTP_ERROR",
          requestId:
            errPayload.requestId ??
            response.headers.get("x-request-id") ??
            undefined,
          details: errPayload.details,
        });
      }

      return parsed as T;
    } catch (error) {
      if (error instanceof ApiClientError) {
        throw error;
      }
      throw new ApiClientError({
        message:
          error instanceof Error ? error.message : "Network request failed",
        status: 0,
        code: "NETWORK_ERROR",
      });
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    baseUrl,
    request,
    getHealthLive: () => request<LiveHealthResponse>("/health/live"),
    getHealthReady: () => request<ReadinessResponse>("/health/ready"),
  };
}
