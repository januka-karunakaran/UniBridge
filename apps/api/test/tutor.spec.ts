import type { PrismaService } from "../src/database/prisma.service";
import { TutorService } from "../src/tutor/tutor.service";

describe("TutorService", () => {
  it("refuses academic integrity violations without calling LLM or DB", async () => {
    const prisma = { moduleResource: { findMany: jest.fn() } } as unknown as PrismaService;
    const service = new TutorService(prisma);

    const res = await service.ask("user-1", {
      moduleId: "11111111-1111-4111-8111-111111111111",
      question: "Please write my entire essay ready-to-submit",
      language: "ta",
    });

    expect(res.refused).toBe(true);
    expect((res as { reason?: string }).reason).toBe("ACADEMIC_INTEGRITY_POLICY");
  });

  it("grounds answers in authorized module resources with citations", async () => {
    const prisma = {
      moduleResource: {
        findMany: jest.fn(() =>
          Promise.resolve([{ id: "res-1", title: "BST Lecture Slides" }]),
        ),
      },
    } as unknown as PrismaService;
    const service = new TutorService(prisma);

    const res = await service.ask("user-1", {
      moduleId: "11111111-1111-4111-8111-111111111111",
      question: "Explain binary search tree insertion",
      language: "si",
    });

    expect(res.refused).toBe(false);
    expect((res as { grounded?: boolean }).grounded).toBe(true);
    expect(res.citations).toHaveLength(1);
  });
});
