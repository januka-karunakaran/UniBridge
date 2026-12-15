import openApiV1 from "@unibridge/contracts/openapi/v1";
import { describe, expect, it, vi } from "vitest";

import { ApiClientError, createApiClient } from "@/lib/api-client";
import { normalizeApiBaseUrl } from "@/lib/env";

describe("normalizeApiBaseUrl", () => {
  it("strips trailing slashes and accepts http/https URLs", () => {
    expect(normalizeApiBaseUrl("http://localhost:4000/api/v1/")).toBe(
      "http://localhost:4000/api/v1",
    );
    expect(normalizeApiBaseUrl("https://api.unibridge.example/api/v1")).toBe(
      "https://api.unibridge.example/api/v1",
    );
  });

  it("rejects invalid or non-HTTP URLs", () => {
    expect(() => normalizeApiBaseUrl("not-a-url")).toThrow(
      /Invalid NEXT_PUBLIC_API_BASE_URL/,
    );
    expect(() => normalizeApiBaseUrl("ftp://api.example.com")).toThrow(
      /Unsupported protocol/,
    );
  });
});

describe("createApiClient", () => {
  it("aligns health routes with published OpenAPI v1 contract", () => {
    expect(openApiV1.paths).toHaveProperty("/api/v1/health/live");
    expect(openApiV1.paths).toHaveProperty("/api/v1/health/ready");
  });

  it("sends credentials=include, X-Request-Id, and parses live and ready health responses", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "ok",
            service: "unibridge-api",
            environment: "test",
            timestamp: "2026-12-14T00:00:00.000Z",
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "ready",
            service: "unibridge-api",
            environment: "test",
            timestamp: "2026-12-15T00:00:00.000Z",
            dependencies: {
              database: { status: "up", pgvectorEnabled: true, latencyMs: 2 },
              redis: { status: "unconfigured" },
            },
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        ),
      );

    const client = createApiClient({
      baseUrl: "http://localhost:4000/api/v1",
      fetchImpl: fetchMock,
    });

    const health = await client.getHealthLive();
    expect(health.status).toBe("ok");
    expect(health.service).toBe("unibridge-api");

    const ready = await client.getHealthReady();
    expect(ready.status).toBe("ready");
    expect(ready.dependencies.database.pgvectorEnabled).toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("http://localhost:4000/api/v1/health/live");
    expect(init?.credentials).toBe("include");
    const headers = new Headers(init?.headers);
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("X-Request-Id")).toBeTruthy();
  });

  it("attaches CSRF header on mutating requests when token is provided", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const client = createApiClient({
      baseUrl: "http://localhost:4000/api/v1",
      fetchImpl: fetchMock,
      getCsrfToken: () => "csrf-token-123",
    });

    await client.request("/example", {
      method: "POST",
      body: JSON.stringify({ hello: "world" }),
    });

    const [, init] = fetchMock.mock.calls[0]!;
    const headers = new Headers(init?.headers);
    expect(headers.get("X-CSRF-Token")).toBe("csrf-token-123");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("parses nested ApiErrorEnvelope returned by AllExceptionsFilter", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed",
            statusCode: 400,
            requestId: "req-xyz",
            timestamp: "2026-12-15T00:00:00.000Z",
            path: "/api/v1/example",
            details: [{ field: "title", constraints: ["title too short"] }],
          },
        }),
        {
          status: 400,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    const client = createApiClient({
      baseUrl: "http://localhost:4000/api/v1",
      fetchImpl: fetchMock,
    });

    await expect(client.getHealthLive()).rejects.toMatchObject({
      name: "ApiClientError",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Request validation failed",
      requestId: "req-xyz",
      details: [{ field: "title", constraints: ["title too short"] }],
    } satisfies Partial<ApiClientError>);
  });
});
