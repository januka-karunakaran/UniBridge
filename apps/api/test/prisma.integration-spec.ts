import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { configureApp } from "../src/app.bootstrap";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/database/prisma.service";
import type { ReadinessResponse } from "../src/health/health.service";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl && process.env.CI === "true") {
  throw new Error("DATABASE_URL must be configured for integration tests in CI");
}
const describeWithDb = databaseUrl ? describe : describe.skip;

describeWithDb("PrismaService & Migrations (PostgreSQL + pgvector integration)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("verifies migrations were deployed without failed entries and pgvector is active", async () => {
    const health = await prisma.checkDatabaseHealth();
    expect(health.status).toBe("up");
    expect(health.pgvectorEnabled).toBe(true);

    const migrations = await prisma.$queryRaw<
      Array<{ migration_name: string; finished_at: Date | null; rolled_back_at: Date | null }>
    >`
      SELECT migration_name, finished_at, rolled_back_at
      FROM _prisma_migrations
      ORDER BY started_at ASC
    `;

    expect(migrations.length).toBeGreaterThanOrEqual(1);
    for (const row of migrations) {
      expect(row.finished_at).not.toBeNull();
      expect(row.rolled_back_at).toBeNull();
    }
  });

  it("GET /api/v1/health/ready reports 200 ready against live PostgreSQL + pgvector", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const response = await request(server)
      .get("/api/v1/health/ready")
      .expect(200);
    const body = response.body as ReadinessResponse;

    expect(body.status).toBe("ready");
    expect(body.dependencies.database.status).toBe("up");
    expect(body.dependencies.database.pgvectorEnabled).toBe(true);
  });

  it("reads and writes SystemMetadata cleanly via PrismaClient", async () => {
    const record = await prisma.systemMetadata.upsert({
      where: { key: "integration_probe" },
      update: { value: "verified" },
      create: { key: "integration_probe", value: "verified" },
    });
    expect(record.key).toBe("integration_probe");
    expect(record.value).toBe("verified");

    const fetched = await prisma.systemMetadata.findUnique({
      where: { key: "integration_probe" },
    });
    expect(fetched?.value).toBe("verified");

    await prisma.systemMetadata.delete({
      where: { key: "integration_probe" },
    });
  });
});
