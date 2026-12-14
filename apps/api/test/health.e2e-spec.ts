import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { configureApp } from "../src/app.bootstrap";
import { AppModule } from "../src/app.module";

interface LiveHealthBody {
  status: string;
  service: string;
  environment: string;
  timestamp: string;
}

describe("HealthController (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/health/live returns service liveness metadata", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const response = await request(server).get("/api/v1/health/live").expect(200);
    const body = response.body as LiveHealthBody;

    expect(body.status).toBe("ok");
    expect(body.service).toBe("unibridge-api");
    expect(body.environment).toBe("test");
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });
});
