import { Injectable } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";
import type { CreateStudyGoalDto } from "./dto/create-study-goal.dto";

@Injectable()
export class PlanningService {
  constructor(private readonly prisma: PrismaService) {}

  createGoal(userId: string, dto: CreateStudyGoalDto) {
    return this.prisma.studyGoal.create({
      data: {
        userId,
        moduleId: dto.moduleId,
        title: dto.title.trim(),
        targetHours: dto.targetHours ?? 2,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : null,
      },
    });
  }

  listGoals(userId: string) {
    return this.prisma.studyGoal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }
}
