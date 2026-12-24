import { ConflictException } from "@nestjs/common";

import type { PrismaService } from "../src/database/prisma.service";
import { MentorshipService } from "../src/mentorship/mentorship.service";

describe("MentorshipService", () => {
  it("creates a booking when no overlap exists and rejects conflicting slots", async () => {
    const create = jest.fn(() => Promise.resolve({ id: "bk-1", status: "PENDING" }));
    const prisma = {
      mentorBooking: {
        findFirst: jest
          .fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ id: "bk-1" }),
        create,
      },
    } as unknown as PrismaService;

    const service = new MentorshipService(prisma);
    const created = await service.createBooking("student-1", {
      mentorId: "11111111-1111-4111-8111-111111111111",
      moduleId: "22222222-2222-4222-8222-222222222222",
      startsAt: "2026-12-25T10:00:00.000Z",
      endsAt: "2026-12-25T11:00:00.000Z",
      topic: "Graph traversal",
    });
    expect(created.id).toBe("bk-1");

    await expect(
      service.createBooking("student-2", {
        mentorId: "11111111-1111-4111-8111-111111111111",
        moduleId: "22222222-2222-4222-8222-222222222222",
        startsAt: "2026-12-25T10:30:00.000Z",
        endsAt: "2026-12-25T11:30:00.000Z",
        topic: "Overlap test",
      }),
    ).rejects.toThrow(ConflictException);
  });
});
