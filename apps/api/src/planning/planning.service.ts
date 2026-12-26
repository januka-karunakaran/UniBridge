import { Injectable } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";
import type { CreateAssignmentDto } from "./dto/create-assignment.dto";
import type { CreateStudyGoalDto } from "./dto/create-study-goal.dto";

export interface AssignmentItem {
  id: string;
  userId: string;
  moduleId: string | null;
  title: string;
  dueAt: string;
  createdAt: string;
}

@Injectable()
export class PlanningService {
  private readonly assignments = new Map<string, AssignmentItem[]>();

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

  createAssignment(userId: string, dto: CreateAssignmentDto): AssignmentItem {
    const existing = this.assignments.get(userId) ?? [];
    const item: AssignmentItem = {
      id: `asg-${existing.length + 1}`,
      userId,
      moduleId: dto.moduleId ?? null,
      title: dto.title.trim(),
      dueAt: new Date(dto.dueAt).toISOString(),
      createdAt: new Date().toISOString(),
    };
    existing.unshift(item);
    this.assignments.set(userId, existing);
    return item;
  }

  listAssignments(userId: string): AssignmentItem[] {
    return this.assignments.get(userId) ?? [];
  }

  async listReminders(userId: string) {
    const goals = await this.listGoals(userId);
    const assignments = this.listAssignments(userId);
    return [
      ...assignments.map((a) => ({
        kind: "ASSIGNMENT_DUE",
        id: a.id,
        title: a.title,
        dueAt: a.dueAt,
      })),
      ...goals
        .filter((g) => g.dueAt !== null)
        .map((g) => ({
          kind: "STUDY_GOAL_DUE",
          id: g.id,
          title: g.title,
          dueAt: g.dueAt instanceof Date ? g.dueAt.toISOString() : String(g.dueAt),
        })),
    ];
  }
}
