import { Injectable } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";
import type {
  CreateModuleDto,
  CreateProgrammeDto,
  CreateUniversityDto,
} from "./dto/taxonomy-admin.dto";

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

  createUniversity(dto: CreateUniversityDto) {
    return this.prisma.university.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        name: dto.name.trim(),
        country: dto.country?.trim() || "LK",
      },
    });
  }

  createProgramme(dto: CreateProgrammeDto) {
    return this.prisma.programme.create({
      data: {
        universityId: dto.universityId,
        code: dto.code.trim().toUpperCase(),
        name: dto.name.trim(),
      },
    });
  }

  createModule(dto: CreateModuleDto) {
    return this.prisma.academicModule.create({
      data: {
        programmeId: dto.programmeId,
        code: dto.code.trim().toUpperCase(),
        title: dto.title.trim(),
        semester: dto.semester,
      },
    });
  }

  async seedDefaultTaxonomy() {
    const uom = await this.prisma.university.upsert({
      where: { code: "UOM" },
      update: {},
      create: { code: "UOM", name: "University of Moratuwa", country: "LK" },
    });
    const cs = await this.prisma.programme.upsert({
      where: {
        universityId_code: { universityId: uom.id, code: "CSE" },
      },
      update: {},
      create: {
        universityId: uom.id,
        code: "CSE",
        name: "Computer Science & Engineering",
      },
    });
    const mod = await this.prisma.academicModule.upsert({
      where: {
        programmeId_code: { programmeId: cs.id, code: "CS1010" },
      },
      update: {},
      create: {
        programmeId: cs.id,
        code: "CS1010",
        title: "Programming Fundamentals",
        semester: 1,
      },
    });
    return { university: uom, programme: cs, module: mod };
  }
}
