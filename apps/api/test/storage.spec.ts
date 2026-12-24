import { ForbiddenException } from "@nestjs/common";

import type { PrismaService } from "../src/database/prisma.service";
import { StorageService } from "../src/storage/storage.service";

describe("StorageService", () => {
  it("creates private storage asset and returns presigned upload URL", async () => {
    const createMock = jest.fn(() => Promise.resolve({ id: "asset-1" }));
    const prisma = {
      storageAsset: { create: createMock },
    } as unknown as PrismaService;

    const service = new StorageService(prisma);
    const res = await service.presignUpload("user-1", {
      fileName: "lecture 01.pdf",
      contentType: "application/pdf",
      sizeBytes: 1024,
    });

    expect(res.assetId).toBe("asset-1");
    expect(res.objectKey).toContain("private/user-1/");
    expect(res.uploadUrl).toContain("sig=");
  });

  it("enforces private ownership on download URL generation", async () => {
    const prisma = {
      storageAsset: {
        findUnique: jest.fn(() =>
          Promise.resolve({
            id: "asset-1",
            ownerId: "user-1",
            objectKey: "private/user-1/file.pdf",
            isPrivate: true,
          }),
        ),
      },
    } as unknown as PrismaService;

    const service = new StorageService(prisma);
    const ok = await service.getSignedDownloadUrl("asset-1", "user-1");
    expect(ok.downloadUrl).toContain("sig=");

    await expect(
      service.getSignedDownloadUrl("asset-1", "other-user"),
    ).rejects.toThrow(ForbiddenException);
  });
});
