import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Auth JWT Bearer Guard E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("rejects unauthenticated and tampered Bearer tokens on /api/v1/auth/me", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    await request(server).get("/api/v1/auth/me").expect(401);

    await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", "Bearer invalid.jwt.token")
      .expect(401);
  });

  it("allows valid Bearer JWT and returns authenticated actor claims", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const secret =
      process.env.JWT_ACCESS_SECRET ||
      "unibridge-dev-only-jwt-secret-change-me-32ch";
    const token = authCrypto.signAccessToken(
      {
        sub: "user-e2e-1",
        email: "e2e@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      secret,
      120,
    );

    const res = await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(res.body).toEqual({
      userId: "user-e2e-1",
      roles: ["STUDENT"],
      emailVerified: true,
    });
  });
});
