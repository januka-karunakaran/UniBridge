import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { RateBookingDto } from "./dto/rate-booking.dto";
import { MentorshipService } from "./mentorship.service";

@ApiTags("mentors")
@ApiBearerAuth()
@Controller("mentors")
export class MentorshipController {
  constructor(private readonly mentorshipService: MentorshipService) {}

  @Post("bookings")
  @ApiOperation({ summary: "Book a conflict-safe peer mentor session" })
  createBooking(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: CreateBookingDto,
  ) {
    return this.mentorshipService.createBooking(actor.userId, dto);
  }

  @Get("bookings/me")
  @ApiOperation({ summary: "List mentorship bookings for the authenticated participant" })
  listMyBookings(@CurrentActor() actor: NonNullable<ActorRequest["actor"]>) {
    return this.mentorshipService.listMyBookings(actor.userId);
  }

  @Get(":mentorId/availability")
  @ApiOperation({ summary: "List booked/busy availability slots for a mentor" })
  getAvailability(@Param("mentorId") mentorId: string) {
    return this.mentorshipService.getMentorAvailability(mentorId);
  }

  @Get("bookings/:id/room")
  @ApiOperation({ summary: "Get session room URL for an authorized booking participant" })
  getSessionRoom(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
  ) {
    return this.mentorshipService.getSessionRoom(id, actor.userId);
  }

  @Post("bookings/:id/rating")
  @ApiOperation({ summary: "Submit a rating for a completed mentor booking" })
  rateBooking(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: RateBookingDto,
  ) {
    return this.mentorshipService.rateBooking(id, actor.userId, dto);
  }
}
