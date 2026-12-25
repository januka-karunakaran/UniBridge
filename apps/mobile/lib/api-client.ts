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

  async login(email: string, password: string): Promise<{
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    user: { id: string; email: string; fullName: string; role: string };
  }> {
    return this.requestJson("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  }

  async register(
    fullName: string,
    email: string,
    password: string,
  ): Promise<{ verificationRequired: boolean }> {
    return this.requestJson("/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password }),
    });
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

  requestPasswordReset(email: string) {
    return this.requestJson<{ accepted: boolean }>(
      "/api/v1/auth/password-reset/request",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      },
    );
  }

  confirmPasswordReset(token: string, newPassword: string) {
    return this.requestJson<{ reset: boolean }>(
      "/api/v1/auth/password-reset/confirm",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      },
    );
  }

  logout(refreshToken: string) {
    return this.requestJson<{ revoked: boolean }>("/api/v1/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  }
}
