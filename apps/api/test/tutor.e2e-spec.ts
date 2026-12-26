import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Tutor History & Citation E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        moduleResource: {
          findMany: () =>
            Promise.resolve([
              { id: "res-1", title: "Algorithms Lecture 01" },
            ]),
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

  it("isolates tutor conversation history per user and returns grounded citations", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const userAToken = signToken("user-tutor-a");
    const userBToken = signToken("user-tutor-b");

    const askRes = await request(server)
      .post("/api/v1/tutor/ask")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        moduleId: "mod-cs1010",
        question: "Explain binary search complexity",
        language: "en",
      })
      .expect(201);

    const askBody = askRes.body as {
      grounded: boolean;
      citations: Array<{ resourceId: string; title: string }>;
    };
    expect(askBody.grounded).toBe(true);
    expect(askBody.citations).toHaveLength(1);

    const threadsA = await request(server)
      .get("/api/v1/tutor/threads")
      .set("Authorization", `Bearer ${userAToken}`)
      .expect(200);
    expect(threadsA.body as unknown[]).toHaveLength(1);

    const threadsB = await request(server)
      .get("/api/v1/tutor/threads")
      .set("Authorization", `Bearer ${userBToken}`)
      .expect(200);
    expect(threadsB.body as unknown[]).toHaveLength(0);
  });
});
