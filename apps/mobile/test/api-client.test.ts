import { MobileApiClient, MobileApiError } from "../lib/api-client";
import { resolveMobileEnvironment } from "../lib/env";

describe("Mobile environment profiles & typed API client", () => {
  it("resolves development, preview, and production profiles with URL validation", () => {
    expect(resolveMobileEnvironment({})).toEqual({
      profile: "development",
      apiBaseUrl: "http://127.0.0.1:4000",
    });

    expect(
      resolveMobileEnvironment({
        EXPO_PUBLIC_APP_ENV: "preview",
        EXPO_PUBLIC_API_BASE_URL: "https://preview.unibridge.lk/v1/",
      }),
    ).toEqual({
      profile: "preview",
      apiBaseUrl: "https://preview.unibridge.lk",
    });

    expect(() =>
      resolveMobileEnvironment({ EXPO_PUBLIC_API_BASE_URL: "ftp://invalid" }),
    ).toThrow("Unsupported API protocol");
  });

  it("fetches typed health payload and maps API error envelopes", async () => {
    const okFetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: "ok",
        service: "unibridge-api",
        timestamp: "2026-12-23T00:00:00.000Z",
      }),
    })) as unknown as typeof fetch;

    const client = new MobileApiClient({
      baseUrl: "http://127.0.0.1:4000",
      fetchImpl: okFetch,
    });
    const health = await client.getHealthLive();
    expect(health.status).toBe("ok");

    const errFetch = jest.fn(async () => ({
      ok: false,
      status: 503,
      json: async () => ({
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Database not ready",
          requestId: "req-mob-1",
        },
      }),
    })) as unknown as typeof fetch;

    const failingClient = new MobileApiClient({
      baseUrl: "http://127.0.0.1:4000",
      fetchImpl: errFetch,
    });
    await expect(failingClient.getHealthReady()).rejects.toMatchObject({
      name: MobileApiError.name,
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      requestId: "req-mob-1",
    });
  });
});
