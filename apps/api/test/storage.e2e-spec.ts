import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Storage MIME/Size Validation & Signed URL E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  const assets = new Map<
    string,
    { id: string; ownerId: string; objectKey: string; isPrivate: boolean }
  >();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        storageAsset: {
          create: ({
            data,
          }: {
            data: { ownerId: string; objectKey: string; isPrivate: boolean };
          }) => {
            const id = `asset-${assets.size + 1}`;
            const record = { id, ...data };
            assets.set(id, record);
            return Promise.resolve(record);
          },
          findUnique: ({ where }: { where: { id: string } }) =>
            Promise.resolve(assets.get(where.id) ?? null),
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

  function signToken(sub = "user-storage-1") {
    const secret =
      process.env.JWT_ACCESS_SECRET ||
      "unibridge-dev-only-jwt-secret-change-me-32ch";
    return authCrypto.signAccessToken(
      {
        sub,
        email: `${sub}@uom.lk`,
        role: "STUDENT",
        emailVerified: true,
      },
      secret,
      120,
    );
  }

  it("rejects unsupported MIME types and oversized uploads with 400", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const token = signToken();

    await request(server)
      .post("/api/v1/storage/presign-upload")
      .set("Authorization", `Bearer ${token}`)
      .send({
        fileName: "malware.exe",
        contentType: "application/x-msdownload",
        sizeBytes: 1024,
      })
      .expect(400);

    await request(server)
      .post("/api/v1/storage/presign-upload")
      .set("Authorization", `Bearer ${token}`)
      .send({
        fileName: "huge.pdf",
        contentType: "application/pdf",
        sizeBytes: 30 * 1024 * 1024,
      })
      .expect(400);
  });

  it("issues presigned upload URL and enforces owner-only signed download URL", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const ownerToken = signToken("user-storage-1");
    const otherToken = signToken("user-storage-2");

    const uploadRes = await request(server)
      .post("/api/v1/storage/presign-upload")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        fileName: "notes.pdf",
        contentType: "application/pdf",
        sizeBytes: 2048,
      })
      .expect(201);

    const uploadBody = uploadRes.body as { assetId: string; uploadUrl: string };
    expect(uploadBody.uploadUrl).toContain("sig=");

    const downloadRes = await request(server)
      .get(`/api/v1/storage/${uploadBody.assetId}/download-url`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .expect(200);

    const downloadBody = downloadRes.body as { downloadUrl: string };
    expect(downloadBody.downloadUrl).toContain("sig=");

    await request(server)
      .get(`/api/v1/storage/${uploadBody.assetId}/download-url`)
      .set("Authorization", `Bearer ${otherToken}`)
      .expect(403);
  });
});
