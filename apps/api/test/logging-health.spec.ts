import type { AppConfigService } from "../src/config/app-config.service";
import type { PrismaService } from "../src/database/prisma.service";
import { HealthService } from "../src/health/health.service";
import {
  redactLogString,
  redactLogValue,
  StructuredLoggerService,
} from "../src/logging/redacted-logger";

function createConfig(overrides: Partial<AppConfigService> = {}): AppConfigService {
  return {
    appName: "unibridge-api",
    nodeEnv: "test",
    logLevel: "info",
    redisUrl: undefined,
    ...overrides,
  } as AppConfigService;
}

describe("StructuredLoggerService & Redaction", () => {
  it("redacts sensitive object keys, Bearer tokens, JWTs, and connection URLs", () => {
    const fakeJwt = `${"eyJ"}hbGciOiJIUzI1NiJ9.${"eyJ"}zdWIiOiIxMjMifQ.signature123456`;
    const redacted = redactLogValue({
      requestId: "req-123",
      password: "super-secret-password",
      refreshToken: "refresh-abc",
      headers: {
        authorization: `Bearer ${fakeJwt}`,
        cookie: "session=secret",
      },
      nested: {
        dsn: "postgresql://admin:SecretPass99@db.local:5432/unibridge",
        cache: "redis://:RedisPass99@redis.local:6379",
      },
    }) as Record<string, unknown>;

    expect(redacted.requestId).toBe("req-123");
    expect(redacted.password).toBe("[REDACTED]");
    expect(redacted.refreshToken).toBe("[REDACTED]");
    expect((redacted.headers as Record<string, unknown>).authorization).toBe(
      "[REDACTED]",
    );
    expect((redacted.headers as Record<string, unknown>).cookie).toBe(
      "[REDACTED]",
    );
    expect(
      redactLogString(`Bearer ${fakeJwt} postgres://u:p@host/db`),
    ).toBe("Bearer [REDACTED] postgresql://[REDACTED]");
    expect(JSON.stringify(redacted)).not.toContain("SecretPass99");
    expect(JSON.stringify(redacted)).not.toContain("RedisPass99");
    expect(JSON.stringify(redacted)).not.toContain("super-secret-password");
  });

  it("filters logs by configured logLevel and writes redacted single-line JSON", () => {
    const lines: string[] = [];
    const logger = new StructuredLoggerService(createConfig({ logLevel: "warn" }));
    logger.setSink((line) => lines.push(line));

    logger.debug("debug ignored", "Test");
    logger.log("info ignored", "Test");
    logger.warn("warn emitted", "Test", { token: "secret-val", ok: true });
    logger.error("error emitted", { password: "secret" }, "Test");

    expect(lines).toHaveLength(2);
    const first = JSON.parse(lines[0]!) as {
      level: string;
      message: string;
      metadata: { token: string; ok: boolean };
    };
    expect(first.level).toBe("warn");
    expect(first.metadata.token).toBe("[REDACTED]");
    expect(first.metadata.ok).toBe(true);
  });
});

describe("HealthService readiness & outage handling", () => {
  it("reports ready when database is up and Redis is unconfigured", async () => {
    const prisma = {
      checkDatabaseHealth: jest.fn().mockResolvedValue({
        status: "up",
        pgvectorEnabled: true,
        latencyMs: 3,
      }),
    } as unknown as PrismaService;

    const service = new HealthService(createConfig(), prisma);
    const result = await service.getReadiness();

    expect(result.ok).toBe(true);
    expect(result.payload.status).toBe("ready");
    expect(result.payload.dependencies.database.status).toBe("up");
    expect(result.payload.dependencies.redis.status).toBe("unconfigured");
  });

  it("reports degraded (503) when database is down or unconfigured", async () => {
    const downPrisma = {
      checkDatabaseHealth: jest.fn().mockResolvedValue({
        status: "down",
        pgvectorEnabled: false,
        error: "Connection refused",
      }),
    } as unknown as PrismaService;

    const downService = new HealthService(createConfig(), downPrisma);
    const downResult = await downService.getReadiness();

    expect(downResult.ok).toBe(false);
    expect(downResult.payload.status).toBe("degraded");
    expect(downResult.payload.dependencies.database.status).toBe("down");
  });

  it("reports degraded when configured Redis is unreachable", async () => {
    const prisma = {
      checkDatabaseHealth: jest.fn().mockResolvedValue({
        status: "up",
        pgvectorEnabled: true,
        latencyMs: 2,
      }),
    } as unknown as PrismaService;

    const service = new HealthService(
      createConfig({ redisUrl: "redis://127.0.0.1:65499" }),
      prisma,
    );
    const result = await service.getReadiness();

    expect(result.ok).toBe(false);
    expect(result.payload.status).toBe("degraded");
    expect(result.payload.dependencies.redis.status).toBe("down");
  });
});
