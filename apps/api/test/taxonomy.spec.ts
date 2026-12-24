import type { PrismaService } from "../src/database/prisma.service";
import { TaxonomyService } from "../src/taxonomy/taxonomy.service";

describe("TaxonomyService", () => {
  it("lists universities with programmes", async () => {
    const findMany = jest.fn(() =>
      Promise.resolve([
        { id: "uni-1", code: "UOM", name: "University of Moratuwa", programmes: [] },
      ]),
    );
    const prisma = { university: { findMany } } as unknown as PrismaService;
    const service = new TaxonomyService(prisma);

    const res = await service.listUniversities();
    expect(res).toHaveLength(1);
    expect(findMany).toHaveBeenCalledTimes(1);
  });

  it("lists academic modules with optional programmeId filter", async () => {
    const findMany = jest.fn(() =>
      Promise.resolve([
        { id: "mod-1", code: "CS1010", title: "Programming Fundamentals", semester: 1 },
      ]),
    );
    const prisma = { academicModule: { findMany } } as unknown as PrismaService;
    const service = new TaxonomyService(prisma);

    const res = await service.listModules("prog-1");
    expect(res).toHaveLength(1);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { programmeId: "prog-1" } }),
    );
  });
});
