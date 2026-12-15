import { parseCorsOrigins, validateEnv } from "../src/config/env.schema";

describe("Environment configuration validation", () => {
  it("applies safe non-secret defaults in development and test", () => {
    const config = validateEnv({ NODE_ENV: "test" });

    expect(config.NODE_ENV).toBe("test");
    expect(config.PORT).toBe(4000);
    expect(config.APP_NAME).toBe("unibridge-api");
    expect(config.LOG_LEVEL).toBe("info");
    expect(config.corsOrigins).toEqual(["http://localhost:3000"]);
  });

  it("coerces valid ports and parses multiple CORS origins", () => {
    const config = validateEnv({
      NODE_ENV: "development",
      PORT: "4100",
      CORS_ORIGINS: "http://localhost:3000, https://web.unibridge.local",
    });

    expect(config.PORT).toBe(4100);
    expect(config.corsOrigins).toEqual([
      "http://localhost:3000",
      "https://web.unibridge.local",
    ]);
  });

  it("rejects out-of-range ports and invalid CORS origins", () => {
    expect(() => validateEnv({ PORT: "70000" })).toThrow(
      /Invalid environment configuration: PORT/,
    );
    expect(() => parseCorsOrigins("ftp://example.com")).toThrow(
      /Unsupported protocol/,
    );
    expect(() => parseCorsOrigins("not-a-url")).toThrow(/Invalid URL/);
  });

  it("requires strong JWT secrets in production without echoing secret values", () => {
    expect(() => validateEnv({ NODE_ENV: "production" })).toThrow(
      /JWT_ACCESS_SECRET is required when NODE_ENV=production/,
    );

    const shortSecret = "too-short-secret";
    let errorMessage = "";
    try {
      validateEnv({
        NODE_ENV: "production",
        JWT_ACCESS_SECRET: shortSecret,
        JWT_REFRESH_SECRET: "a".repeat(32),
      });
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }

    expect(errorMessage).toContain("JWT_ACCESS_SECRET must be at least 32 characters");
    expect(errorMessage).not.toContain(shortSecret);
  });

  it("validates DATABASE_URL format and requires it in production without echoing credentials", () => {
    const valid = validateEnv({
      NODE_ENV: "development",
      DATABASE_URL: "postgresql://unibridge:devpass@127.0.0.1:5432/unibridge_dev",
    });
    expect(valid.DATABASE_URL).toBe(
      "postgresql://unibridge:devpass@127.0.0.1:5432/unibridge_dev",
    );

    const badUrl = "mysql://user:supersecretpass@localhost:3306/db";
    let errorMessage = "";
    try {
      validateEnv({
        NODE_ENV: "development",
        DATABASE_URL: badUrl,
      });
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }
    expect(errorMessage).toContain("DATABASE_URL");
    expect(errorMessage).not.toContain("supersecretpass");

    expect(() =>
      validateEnv({
        NODE_ENV: "production",
        JWT_ACCESS_SECRET: "a".repeat(32),
        JWT_REFRESH_SECRET: "b".repeat(32),
      }),
    ).toThrow(/DATABASE_URL is required when NODE_ENV=production/);
  });
});
