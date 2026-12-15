import type { AppConfigService } from "../src/config/app-config.service";
import {
  PrismaService,
  sanitizeDatabaseError,
} from "../src/database/prisma.service";

function createStubConfig(databaseUrl?: string): AppConfigService {
  return {
    databaseUrl,
  } as AppConfigService;
}

describe("PrismaService unit lifecycle & sanitization", () => {
  it("redacts PostgreSQL credentials from error messages", () => {
    const sanitized = sanitizeDatabaseError(
      new Error(
        "Failed connecting to postgresql://admin:SuperSecret123@db.internal:5432/unibridge",
      ),
    );
    expect(sanitized).toContain("postgresql://[REDACTED]");
    expect(sanitized).not.toContain("SuperSecret123");
  });

  it("reports unconfigured when DATABASE_URL is absent and skips connect", async () => {
    const service = new PrismaService(createStubConfig(undefined));
    const connectSpy = jest.spyOn(service, "$connect").mockResolvedValue();

    await service.onModuleInit();
    const health = await service.checkDatabaseHealth();

    expect(connectSpy).not.toHaveBeenCalled();
    expect(health).toEqual({
      status: "unconfigured",
      pgvectorEnabled: false,
    });
  });

  it("connects, queries health, and disconnects cleanly when DATABASE_URL is set", async () => {
    const service = new PrismaService(
      createStubConfig("postgresql://unibridge:pass@127.0.0.1:5433/unibridge_test"),
    );
    const connectSpy = jest.spyOn(service, "$connect").mockResolvedValue();
    const disconnectSpy = jest.spyOn(service, "$disconnect").mockResolvedValue();
    const querySpy = jest
      .spyOn(service, "$queryRaw")
      .mockResolvedValueOnce([{ "?column?": 1 }])
      .mockResolvedValueOnce([{ vectorEnabled: true }]);

    await service.onModuleInit();
    const health = await service.checkDatabaseHealth();
    await service.onModuleDestroy();

    expect(connectSpy).toHaveBeenCalledTimes(1);
    expect(querySpy).toHaveBeenCalledTimes(2);
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
    expect(health.status).toBe("up");
    expect(health.pgvectorEnabled).toBe(true);
    expect(typeof health.latencyMs).toBe("number");
  });

  it("returns down with redacted error when database query fails", async () => {
    const service = new PrismaService(
      createStubConfig("postgresql://unibridge:pass@127.0.0.1:5433/unibridge_test"),
    );
    jest
      .spyOn(service, "$queryRaw")
      .mockRejectedValueOnce(
        new Error("Can't reach postgres://unibridge:topsecret@127.0.0.1:5433/db"),
      );

    const health = await service.checkDatabaseHealth();
    expect(health.status).toBe("down");
    expect(health.pgvectorEnabled).toBe(false);
    expect(health.error).toContain("postgresql://[REDACTED]");
    expect(health.error).not.toContain("topsecret");
  });
});
