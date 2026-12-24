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
});
