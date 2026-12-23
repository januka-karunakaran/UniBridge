import type {
  ApiErrorEnvelope,
  LiveHealthResponse,
  ReadinessResponse,
} from "@unibridge/contracts";

import { resolveMobileEnvironment } from "./env";

export class MobileApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = "MobileApiError";
  }
}

export interface MobileApiClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class MobileApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: MobileApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? resolveMobileEnvironment().apiBaseUrl;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async getHealthLive(): Promise<LiveHealthResponse> {
    return this.requestJson<LiveHealthResponse>("/api/v1/health/live");
  }

  async getHealthReady(): Promise<ReadinessResponse> {
    return this.requestJson<ReadinessResponse>("/api/v1/health/ready");
  }

  private async requestJson<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });

    const payload = (await response.json()) as T | ApiErrorEnvelope;
    if (!response.ok) {
      const err = payload as ApiErrorEnvelope;
      throw new MobileApiError(
        response.status,
        err.error?.code ?? "API_ERROR",
        err.error?.message ?? `Request failed with status ${response.status}`,
        err.error?.requestId,
      );
    }

    return payload as T;
  }
}
