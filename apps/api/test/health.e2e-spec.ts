import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { configureApp } from "../src/app.bootstrap";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/database/prisma.service";
import type { ReadinessResponse } from "../src/health/health.service";

interface LiveHealthBody {
  status: string;
  service: string;
  environment: string;
  timestamp: string;
}

describe("HealthController (e2e)", () => {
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

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("GET /api/v1/health/live returns service liveness metadata and X-Request-Id", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const response = await request(server)
      .get("/api/v1/health/live")
      .set("X-Request-Id", "health-probe-12345")
      .expect(200);
    const body = response.body as LiveHealthBody;

    expect(response.headers["x-request-id"]).toBe("health-probe-12345");
    expect(body.status).toBe("ok");
    expect(body.service).toBe("unibridge-api");
    expect(body.environment).toBe("test");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });

  it("GET /api/v1/health/ready returns 503 during database outage and 200 when healthy", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    jest.spyOn(prisma, "checkDatabaseHealth").mockResolvedValueOnce({
      status: "down",
      pgvectorEnabled: false,
      error: "Connection refused",
    });

    const downResponse = await request(server)
      .get("/api/v1/health/ready")
      .expect(503);
    const downBody = downResponse.body as ReadinessResponse;
    expect(downBody.status).toBe("degraded");
    expect(downBody.dependencies.database.status).toBe("down");

    jest.spyOn(prisma, "checkDatabaseHealth").mockResolvedValueOnce({
      status: "up",
      pgvectorEnabled: true,
      latencyMs: 2,
    });

    const upResponse = await request(server)
      .get("/api/v1/health/ready")
      .expect(200);
    const upBody = upResponse.body as ReadinessResponse;
    expect(upBody.status).toBe("ready");
    expect(upBody.dependencies.database.status).toBe("up");
    expect(upBody.dependencies.database.pgvectorEnabled).toBe(true);
  });
});
