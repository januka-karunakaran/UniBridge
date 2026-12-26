import { createHmac, randomUUID } from "node:crypto";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";
import type { PresignUploadDto } from "./dto/presign-upload.dto";

const DEFAULT_SIGNING_SECRET = "unibridge-dev-storage-signing-secret";
const URL_TTL_SECONDS = 300;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/png",
  "image/jpeg",
]);

@Injectable()
export class StorageService {
  constructor(private readonly prisma: PrismaService) {}

  private signObjectKey(objectKey: string, expiresAtUnix: number): string {
    const secret = process.env.STORAGE_SIGNING_SECRET || DEFAULT_SIGNING_SECRET;
    return createHmac("sha256", secret)
      .update(`${objectKey}:${expiresAtUnix}`)
      .digest("hex");
  }

  async presignUpload(ownerId: string, dto: PresignUploadDto) {
    if (!ALLOWED_MIME_TYPES.has(dto.contentType)) {
      throw new BadRequestException("Unsupported file contentType.");
    }
    if (dto.sizeBytes <= 0 || dto.sizeBytes > MAX_UPLOAD_BYTES) {
      throw new BadRequestException("File sizeBytes exceeds allowed limits.");
    }
    const sanitizedName = dto.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `private/${ownerId}/${randomUUID()}-${sanitizedName}`;
    const asset = await this.prisma.storageAsset.create({
      data: {
        ownerId,
        objectKey,
        contentType: dto.contentType,
        sizeBytes: dto.sizeBytes,
        isPrivate: true,
      },
    });
    const expiresAtUnix = Math.floor(Date.now() / 1000) + URL_TTL_SECONDS;
    const signature = this.signObjectKey(objectKey, expiresAtUnix);
    const baseUrl =
      process.env.S3_PUBLIC_ENDPOINT ?? "http://127.0.0.1:9000/unibridge-private";
    return {
      assetId: asset.id,
      objectKey,
      uploadUrl: `${baseUrl}/${objectKey}?expires=${expiresAtUnix}&sig=${signature}`,
      expiresInSeconds: URL_TTL_SECONDS,
    };
  }

  async getSignedDownloadUrl(assetId: string, actorUserId: string) {
    const asset = await this.prisma.storageAsset.findUnique({
      where: { id: assetId },
    });
    if (!asset) {
      throw new NotFoundException("Storage asset not found.");
    }
    if (asset.isPrivate && asset.ownerId !== actorUserId) {
      throw new ForbiddenException("Access to private storage asset denied.");
    }
    const expiresAtUnix = Math.floor(Date.now() / 1000) + URL_TTL_SECONDS;
    const signature = this.signObjectKey(asset.objectKey, expiresAtUnix);
    const baseUrl =
      process.env.S3_PUBLIC_ENDPOINT ?? "http://127.0.0.1:9000/unibridge-private";
    return {
      assetId: asset.id,
      downloadUrl: `${baseUrl}/${asset.objectKey}?expires=${expiresAtUnix}&sig=${signature}`,
      expiresInSeconds: URL_TTL_SECONDS,
    };
  }
}
