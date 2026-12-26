import { Injectable } from "@nestjs/common";
import { ResourceVisibility } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import type { AskTutorDto } from "./dto/ask-tutor.dto";

const INTEGRITY_REFUSAL_PATTERNS = [
  /write\s+(my|the)\s+(entire\s+)?(essay|assignment|report|lab\s+report)/i,
  /solve\s+(this|my)\s+(exam|quiz|test)\s+for\s+me/i,
  /ready[-\s]to[-\s]submit/i,
];

export interface TutorThreadEntry {
  id: string;
  userId: string;
  moduleId: string;
  language: string;
  question: string;
  answer: string;
  citations: Array<{ resourceId: string; title: string }>;
  createdAt: string;
}

@Injectable()
export class TutorService {
  private readonly threads = new Map<string, TutorThreadEntry[]>();

  constructor(private readonly prisma: PrismaService) {}

  listThreads(actorUserId: string): TutorThreadEntry[] {
    return this.threads.get(actorUserId) ?? [];
  }

  isIntegrityViolation(question: string): boolean {
    return INTEGRITY_REFUSAL_PATTERNS.some((pattern) => pattern.test(question));
  }

  async ask(actorUserId: string, dto: AskTutorDto) {
    const language = dto.language ?? "en";
    if (this.isIntegrityViolation(dto.question)) {
      return {
        refused: true,
        reason: "ACADEMIC_INTEGRITY_POLICY",
        language,
        answer:
          "UniBridge cannot write ready-to-submit assignments or solve exams for you. Ask for concept explanations, study steps, or feedback on your own outline.",
        citations: [],
      };
    }

    const resources = await this.prisma.moduleResource.findMany({
      where: {
        moduleId: dto.moduleId,
        OR: [{ ownerId: actorUserId }, { visibility: ResourceVisibility.MODULE }],
      },
      select: { id: true, title: true },
      take: 5,
    });

    if (resources.length === 0) {
      return {
        refused: false,
        grounded: false,
        language,
        answer:
          "No authorized module resources were found to ground an answer. Upload or select module materials first.",
        citations: [],
      };
    }

    const response = {
      refused: false,
      grounded: true,
      language,
      answer: `Grounded study guidance (${language}) based on ${resources.map((r) => r.title).join(", ")}.`,
      citations: resources.map((r) => ({ resourceId: r.id, title: r.title })),
    };

    const existing = this.threads.get(actorUserId) ?? [];
    existing.unshift({
      id: `thread-${existing.length + 1}`,
      userId: actorUserId,
      moduleId: dto.moduleId,
      language,
      question: dto.question,
      answer: response.answer,
      citations: response.citations,
      createdAt: new Date().toISOString(),
    });
    this.threads.set(actorUserId, existing);

    return response;
  }
}
