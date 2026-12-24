import { NotFoundException } from "@nestjs/common";
import { UserRole } from "@prisma/client";

import type { PrismaService } from "../src/database/prisma.service";
import { UsersService } from "../src/users/users.service";

describe("UsersService", () => {
  it("returns user profile with default language fallback", async () => {
    const prisma = {
      user: {
        findUnique: jest.fn(() =>
          Promise.resolve({
            id: "u1",
            email: "student@uni.lk",
            fullName: "Nimal",
            role: UserRole.STUDENT,
            emailVerifiedAt: new Date(),
            profile: null,
          }),
        ),
      },
    } as unknown as PrismaService;

    const service = new UsersService(prisma);
    const me = await service.getMe("u1");
    expect(me.profile.preferredLanguage).toBe("en");
    expect(me.emailVerified).toBe(true);
  });

  it("throws NotFoundException when user does not exist", async () => {
    const prisma = {
      user: {
        findUnique: jest.fn(() => Promise.resolve(null)),
      },
    } as unknown as PrismaService;

    const service = new UsersService(prisma);
    await expect(service.getMe("missing")).rejects.toThrow(NotFoundException);
  });

  it("upserts profile preferences", async () => {
    const upsertMock = jest.fn(() =>
      Promise.resolve({
        userId: "u1",
        preferredLanguage: "ta",
        universityName: "University of Moratuwa",
      }),
    );
    const prisma = {
      userProfile: {
        upsert: upsertMock,
      },
    } as unknown as PrismaService;

    const service = new UsersService(prisma);
    const updated = await service.updateMe("u1", {
      preferredLanguage: "ta",
      universityName: "University of Moratuwa",
    });
    expect(updated.preferredLanguage).toBe("ta");
    expect(upsertMock).toHaveBeenCalledTimes(1);
  });
});
