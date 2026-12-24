import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../database/prisma.service";
import type { UpdateProfileDto } from "./dto/update-profile.dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        emailVerifiedAt: true,
        profile: {
          select: {
            preferredLanguage: true,
            universityName: true,
            programme: true,
            studyYear: true,
            bio: true,
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundException("User not found.");
    }
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      emailVerified: user.emailVerifiedAt !== null,
      profile: user.profile ?? {
        preferredLanguage: "en",
        universityName: null,
        programme: null,
        studyYear: null,
        bio: null,
      },
    };
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        preferredLanguage: dto.preferredLanguage ?? "en",
        universityName: dto.universityName,
        programme: dto.programme,
        studyYear: dto.studyYear,
        bio: dto.bio,
      },
      update: {
        ...(dto.preferredLanguage !== undefined
          ? { preferredLanguage: dto.preferredLanguage }
          : {}),
        ...(dto.universityName !== undefined
          ? { universityName: dto.universityName }
          : {}),
        ...(dto.programme !== undefined ? { programme: dto.programme } : {}),
        ...(dto.studyYear !== undefined ? { studyYear: dto.studyYear } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio } : {}),
      },
    });
  }
}
