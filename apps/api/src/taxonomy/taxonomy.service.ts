import { Injectable } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";

@Injectable()
export class TaxonomyService {
  constructor(private readonly prisma: PrismaService) {}

  listUniversities() {
    return this.prisma.university.findMany({
      orderBy: { name: "asc" },
      include: {
        programmes: {
          orderBy: { code: "asc" },
        },
      },
    });
  }

  listModules(programmeId?: string) {
    return this.prisma.academicModule.findMany({
      where: programmeId ? { programmeId } : undefined,
      orderBy: [{ semester: "asc" }, { code: "asc" }],
      include: {
        programme: {
          select: {
            id: true,
            code: true,
            name: true,
            universityId: true,
          },
        },
      },
    });
  }
}
