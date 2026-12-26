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

  extractTextFromBuffer(buffer: Buffer, contentType: string): string {
    if (
      contentType === "text/plain" ||
      contentType === "application/pdf" ||
      contentType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return buffer
        .toString("utf8")
        .replace(/[^\x20-\x7E\n\r\t\u0B80-\u0BFF\u0D80-\u0DFF]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }
    return "";
  }

  computeEmbedding(text: string, dimensions = 16): number[] {
    const vector = new Array<number>(dimensions).fill(0);
    const normalized = text.toLowerCase().trim();
    for (let i = 0; i < normalized.length; i += 1) {
      const code = normalized.charCodeAt(i);
      const idx = i % dimensions;
      vector[idx] = (vector[idx] ?? 0) + code;
    }
    const magnitude = Math.sqrt(
      vector.reduce((sum, val) => sum + val * val, 0),
    );
    if (magnitude === 0) {
      return vector;
    }
    return vector.map((val) => val / magnitude);
  }

  cosineSimilarity(a: number[], b: number[]): number {
    const len = Math.min(a.length, b.length);
    if (len === 0) {
      return 0;
    }
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < len; i += 1) {
      const va = a[i] ?? 0;
      const vb = b[i] ?? 0;
      dot += va * vb;
      magA += va * va;
      magB += vb * vb;
    }
    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return denom === 0 ? 0 : dot / denom;
  }

  async searchSimilarChunks(resourceId: string, query: string, limit = 5) {
    const chunks = await this.prisma.documentChunk.findMany({
      where: { resourceId },
      orderBy: { chunkIndex: "asc" },
    });
    const queryVec = this.computeEmbedding(query);
    return chunks
      .map((chunk) => ({
        ...chunk,
        score: this.cosineSimilarity(
          queryVec,
          this.computeEmbedding(chunk.content),
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  async processIngestionJob(job: {
    resourceId: string;
    contentType: string;
    buffer: Buffer;
    pageNumber?: number;
  }) {
    const extracted = this.extractTextFromBuffer(job.buffer, job.contentType);
    return this.ingestText(job.resourceId, extracted, job.pageNumber);
  }
}
