import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import type { CreateBookingDto } from "./dto/create-booking.dto";
import type { RateBookingDto } from "./dto/rate-booking.dto";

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

  getMentorAvailability(mentorId: string) {
    return this.prisma.mentorBooking.findMany({
      where: {
        mentorId,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      },
      select: { id: true, startsAt: true, endsAt: true, status: true },
      orderBy: { startsAt: "asc" },
    });
  }

  async getSessionRoom(bookingId: string, actorUserId: string) {
    const booking = await this.prisma.mentorBooking.findUnique({
      where: { id: bookingId },
    });
    if (!booking) {
      throw new NotFoundException("Booking not found.");
    }
    if (booking.studentId !== actorUserId && booking.mentorId !== actorUserId) {
      throw new ForbiddenException("Only booking participants can access the session room.");
    }
    return {
      bookingId: booking.id,
      roomUrl: `https://meet.unibridge.lk/rooms/${booking.id}`,
      startsAt: booking.startsAt,
      endsAt: booking.endsAt,
    };
  }

  async rateBooking(bookingId: string, actorUserId: string, dto: RateBookingDto) {
    const booking = await this.prisma.mentorBooking.findUnique({
      where: { id: bookingId },
    });
    if (!booking) {
      throw new NotFoundException("Booking not found.");
    }
    if (booking.studentId !== actorUserId) {
      throw new ForbiddenException("Only the student participant can rate this session.");
    }
    return {
      bookingId: booking.id,
      mentorId: booking.mentorId,
      rating: dto.rating,
      comment: dto.comment?.trim() ?? null,
      submittedAt: new Date().toISOString(),
    };
  }
}
