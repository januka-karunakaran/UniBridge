import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { BookingStatus } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import type { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class MentorshipService {
  constructor(private readonly prisma: PrismaService) {}

  async createBooking(studentId: string, dto: CreateBookingDto) {
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (endsAt <= startsAt) {
      throw new BadRequestException("Booking end time must be after start time.");
    }

    const overlapping = await this.prisma.mentorBooking.findFirst({
      where: {
        mentorId: dto.mentorId,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
      },
      select: { id: true },
    });

    if (overlapping) {
      throw new ConflictException("Mentor slot is already booked.");
    }

    return this.prisma.mentorBooking.create({
      data: {
        mentorId: dto.mentorId,
        studentId,
        moduleId: dto.moduleId,
        startsAt,
        endsAt,
        topic: dto.topic.trim(),
      },
    });
  }

  listMyBookings(actorUserId: string) {
    return this.prisma.mentorBooking.findMany({
      where: {
        OR: [{ studentId: actorUserId }, { mentorId: actorUserId }],
      },
      orderBy: { startsAt: "asc" },
    });
  }
}
