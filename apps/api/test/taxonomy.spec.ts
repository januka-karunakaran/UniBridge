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

  it("creates university, programme, and module with normalized codes", async () => {
    const uniCreate = jest.fn(({ data }: { data: { code: string } }) =>
      Promise.resolve({ id: "uni-1", ...data }),
    );
    const progCreate = jest.fn(({ data }: { data: { code: string } }) =>
      Promise.resolve({ id: "prog-1", ...data }),
    );
    const modCreate = jest.fn(({ data }: { data: { code: string } }) =>
      Promise.resolve({ id: "mod-1", ...data }),
    );
    const prisma = {
      university: { create: uniCreate },
      programme: { create: progCreate },
      academicModule: { create: modCreate },
    } as unknown as PrismaService;
    const service = new TaxonomyService(prisma);

    const uni = await service.createUniversity({
      code: "uom",
      name: "University of Moratuwa",
    });
    expect(uni.code).toBe("UOM");

    const prog = await service.createProgramme({
      universityId: "uni-1",
      code: "cse",
      name: "Computer Science",
    });
    expect(prog.code).toBe("CSE");

    const mod = await service.createModule({
      programmeId: "prog-1",
      code: "cs1010",
      title: "Programming Fundamentals",
      semester: 1,
    });
    expect(mod.code).toBe("CS1010");
  });

  it("seeds default taxonomy idempotently", async () => {
    const uniUpsert = jest.fn(() =>
      Promise.resolve({ id: "uni-uom", code: "UOM", name: "University of Moratuwa" }),
    );
    const progUpsert = jest.fn(() =>
      Promise.resolve({ id: "prog-cse", code: "CSE", name: "Computer Science & Engineering" }),
    );
    const modUpsert = jest.fn(() =>
      Promise.resolve({ id: "mod-cs1010", code: "CS1010", title: "Programming Fundamentals" }),
    );
    const prisma = {
      university: { upsert: uniUpsert },
      programme: { upsert: progUpsert },
      academicModule: { upsert: modUpsert },
    } as unknown as PrismaService;
    const service = new TaxonomyService(prisma);

    const seeded = await service.seedDefaultTaxonomy();
    expect(seeded.university.code).toBe("UOM");
    expect(seeded.programme.code).toBe("CSE");
    expect(seeded.module.code).toBe("CS1010");
  });
});
