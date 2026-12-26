import type { PrismaService } from "../src/database/prisma.service";
import { IngestionService } from "../src/ingestion/ingestion.service";

describe("IngestionService", () => {
  it("chunks text deterministically and persists document chunks", async () => {
    const createMany = jest.fn(() => Promise.resolve({ count: 2 }));
    const prisma = {
      documentChunk: { createMany },
    } as unknown as PrismaService;
    const service = new IngestionService(prisma);

    const longText = "A".repeat(1000);
    const res = await service.ingestText("res-1", longText, 1);

    expect(res).toEqual({ resourceId: "res-1", chunksCreated: 2 });
    expect(createMany).toHaveBeenCalledTimes(1);
  });

  it("processes PDF/DOCX buffers and ranks chunks by cosine similarity", async () => {
    const createMany = jest.fn(() => Promise.resolve({ count: 1 }));
    const findMany = jest.fn(() =>
      Promise.resolve([
        {
          id: "c1",
          resourceId: "res-1",
          chunkIndex: 0,
          content: "Binary search trees and AVL rotations",
        },
        {
          id: "c2",
          resourceId: "res-1",
          chunkIndex: 1,
          content: "Database normalization and BCNF",
        },
      ]),
    );
    const prisma = {
      documentChunk: { createMany, findMany },
    } as unknown as PrismaService;
    const service = new IngestionService(prisma);

    const jobResult = await service.processIngestionJob({
      resourceId: "res-1",
      contentType: "application/pdf",
      buffer: Buffer.from("Binary search trees lecture notes"),
      pageNumber: 2,
    });
    expect(jobResult.chunksCreated).toBe(1);

    const ranked = await service.searchSimilarChunks(
      "res-1",
      "Binary search trees",
      2,
    );
    expect(ranked).toHaveLength(2);
    expect(ranked[0]?.score).toBeGreaterThanOrEqual(ranked[1]?.score ?? 0);
  });
});
