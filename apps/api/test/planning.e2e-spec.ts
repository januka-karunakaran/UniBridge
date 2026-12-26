import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Planning Assignments & Reminders E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        studyGoal: {
          findMany: () => Promise.resolve([]),
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  function signToken(sub: string) {
    const secret =
      process.env.JWT_ACCESS_SECRET ||
      "unibridge-dev-only-jwt-secret-change-me-32ch";
    return authCrypto.signAccessToken(
      { sub, email: `${sub}@uom.lk`, role: "STUDENT", emailVerified: true },
      secret,
      120,
    );
  }

  it("creates assignments and returns isolated reminders per user", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const token = signToken("user-plan-1");
    const otherToken = signToken("user-plan-2");

    const createRes = await request(server)
      .post("/api/v1/planning/assignments")
      .set("Authorization", `Bearer ${token}`)
      .send({
        moduleId: "mod-cs1010",
        title: "Lab 03 Report",
        dueAt: "2026-12-31T18:00:00.000Z",
      })
      .expect(201);

    expect((createRes.body as { title: string }).title).toBe("Lab 03 Report");

    const remindersRes = await request(server)
      .get("/api/v1/planning/reminders")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(remindersRes.body as unknown[]).toHaveLength(1);

    const otherReminders = await request(server)
      .get("/api/v1/planning/reminders")
      .set("Authorization", `Bearer ${otherToken}`)
      .expect(200);
    expect(otherReminders.body as unknown[]).toHaveLength(0);
  });
});
