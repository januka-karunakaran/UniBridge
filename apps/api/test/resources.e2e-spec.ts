import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Resources PATCH/DELETE/Flag E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  const resources = new Map<
    string,
    {
      id: string;
      ownerId: string;
      moduleId: string;
      assetId: string;
      title: string;
      kind: string;
      visibility: string;
    }
  >();

  beforeAll(async () => {
    resources.set("res-1", {
      id: "res-1",
      ownerId: "user-res-owner",
      moduleId: "mod-1",
      assetId: "asset-1",
      title: "Week 1 Slides",
      kind: "NOTES",
      visibility: "PRIVATE",
    });

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        moduleResource: {
          findUnique: ({ where }: { where: { id: string } }) =>
            Promise.resolve(resources.get(where.id) ?? null),
          update: ({
            where,
            data,
          }: {
            where: { id: string };
            data: Partial<{ title: string; visibility: string }>;
          }) => {
            const existing = resources.get(where.id);
            if (!existing) {
              return Promise.resolve(null);
            }
            const updated = { ...existing, ...data };
            resources.set(where.id, updated);
            return Promise.resolve(updated);
          },
          delete: ({ where }: { where: { id: string } }) => {
            const existing = resources.get(where.id);
            resources.delete(where.id);
            return Promise.resolve(existing ?? null);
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

  it("enforces owner-only PATCH and DELETE and allows visibility update to LINK_RESTRICTED", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const ownerToken = signToken("user-res-owner");
    const otherToken = signToken("user-res-other");

    await request(server)
      .patch("/api/v1/resources/res-1")
      .set("Authorization", `Bearer ${otherToken}`)
      .send({ title: "Hijacked" })
      .expect(403);

    const patchRes = await request(server)
      .patch("/api/v1/resources/res-1")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ visibility: "LINK_RESTRICTED", title: "Week 1 Updated" })
      .expect(200);

    const patchBody = patchRes.body as { visibility: string; title: string };
    expect(patchBody.visibility).toBe("LINK_RESTRICTED");
    expect(patchBody.title).toBe("Week 1 Updated");

    const flagRes = await request(server)
      .post("/api/v1/resources/res-1/flag")
      .set("Authorization", `Bearer ${otherToken}`)
      .send({ reason: "Contains outdated syllabus link" })
      .expect(201);

    const flagBody = flagRes.body as { flagged: boolean };
    expect(flagBody.flagged).toBe(true);

    await request(server)
      .delete("/api/v1/resources/res-1")
      .set("Authorization", `Bearer ${otherToken}`)
      .expect(403);

    const delRes = await request(server)
      .delete("/api/v1/resources/res-1")
      .set("Authorization", `Bearer ${ownerToken}`)
      .expect(200);

    const delBody = delRes.body as { deleted: boolean };
    expect(delBody.deleted).toBe(true);
  });
});
