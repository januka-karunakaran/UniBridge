import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Auth Security Regression E2E (FEAT-003-007)", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();
  const jwtSecret =
    process.env.JWT_ACCESS_SECRET ||
    "unibridge-dev-only-jwt-secret-change-me-32ch";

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

  it("rejects unauthenticated requests across protected endpoints with 401", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    await request(server).get("/api/v1/auth/me").expect(401);
    await request(server).get("/api/v1/users/me").expect(401);
    await request(server).get("/api/v1/resources").expect(401);
    await request(server).get("/api/v1/planning/goals").expect(401);
  });

  it("rejects expired and tampered Bearer JWTs with 401", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const expiredToken = authCrypto.signAccessToken(
      {
        sub: "user-expired",
        email: "expired@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      jwtSecret,
      -30,
    );
    await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${expiredToken}`)
      .expect(401);

    const validToken = authCrypto.signAccessToken(
      {
        sub: "user-valid",
        email: "valid@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      jwtSecret,
      120,
    );
    await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${validToken}tampered`)
      .expect(401);
  });

  it("accepts valid Bearer JWT on protected /auth/me", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const validToken = authCrypto.signAccessToken(
      {
        sub: "user-reg-1",
        email: "student@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      jwtSecret,
      120,
    );

    const res = await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);

    expect(res.body).toEqual({
      userId: "user-reg-1",
      roles: ["STUDENT"],
      emailVerified: true,
    });
  });
});
