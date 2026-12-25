import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Users /me E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  const userRecord = {
    id: "user-e2e-me-1",
    email: "me@uom.lk",
    fullName: "Nimal Perera",
    role: "STUDENT",
    emailVerifiedAt: new Date(),
    profile: {
      preferredLanguage: "en",
      universityName: "University of Moratuwa",
      programme: "Computer Science",
      studyYear: 2,
      bio: null as string | null,
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        user: {
          findUnique: ({ where }: { where: { id: string } }) =>
            Promise.resolve(
              where.id === userRecord.id
                ? { ...userRecord, profile: { ...userRecord.profile } }
                : null,
            ),
        },
        userProfile: {
          upsert: ({
            update,
          }: {
            update: Partial<typeof userRecord.profile>;
          }) => {
            Object.assign(userRecord.profile, update);
            return Promise.resolve({
              userId: userRecord.id,
              ...userRecord.profile,
            });
          },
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

  function signToken() {
    const secret =
      process.env.JWT_ACCESS_SECRET ||
      "unibridge-dev-only-jwt-secret-change-me-32ch";
    return authCrypto.signAccessToken(
      {
        sub: userRecord.id,
        email: userRecord.email,
        role: "STUDENT",
        emailVerified: true,
      },
      secret,
      120,
    );
  }

  it("rejects unauthenticated GET /api/v1/users/me with 401", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    await request(server).get("/api/v1/users/me").expect(401);
  });

  it("returns profile on GET /api/v1/users/me and persists language preference via PATCH /api/v1/users/me", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const token = signToken();

    const getRes = await request(server)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const getBody = getRes.body as {
      email: string;
      profile: { preferredLanguage: string };
    };
    expect(getBody.email).toBe("me@uom.lk");
    expect(getBody.profile.preferredLanguage).toBe("en");

    const patchRes = await request(server)
      .patch("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ preferredLanguage: "ta", universityName: "University of Colombo" })
      .expect(200);

    const patchBody = patchRes.body as {
      preferredLanguage: string;
      universityName: string;
    };
    expect(patchBody.preferredLanguage).toBe("ta");
    expect(patchBody.universityName).toBe("University of Colombo");

    const verifyRes = await request(server)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const verifyBody = verifyRes.body as {
      profile: { preferredLanguage: string; universityName: string };
    };
    expect(verifyBody.profile.preferredLanguage).toBe("ta");
    expect(verifyBody.profile.universityName).toBe("University of Colombo");
  });
});
