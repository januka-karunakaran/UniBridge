import { Injectable } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";

@Injectable()
export class IngestionService {
  constructor(private readonly prisma: PrismaService) {}

  chunkText(text: string, maxChunkLength = 800): string[] {
    const normalized = text.replace(/\r\n/g, "\n").trim();
    if (!normalized) {
      return [];
    }
    const chunks: string[] = [];
    for (let i = 0; i < normalized.length; i += maxChunkLength) {
      chunks.push(normalized.slice(i, i + maxChunkLength));
    }
    return chunks;
  }

  async ingestText(resourceId: string, text: string, pageNumber?: number) {
    const parts = this.chunkText(text);
    if (parts.length === 0) {
      return { resourceId, chunksCreated: 0 };
    }
    await this.prisma.documentChunk.createMany({
      data: parts.map((content, chunkIndex) => ({
        resourceId,
        chunkIndex,
        pageNumber: pageNumber ?? null,
        content,
      })),
      skipDuplicates: true,
    });
    return { resourceId, chunksCreated: parts.length };
  }
}
