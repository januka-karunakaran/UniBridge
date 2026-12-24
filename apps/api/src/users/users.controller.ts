import { Body, Controller, Get, Patch } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UsersService } from "./users.service";

@ApiTags("users")
@ApiBearerAuth()
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  @ApiOperation({ summary: "Get authenticated user profile and preferences" })
  getMe(@CurrentActor() actor: NonNullable<ActorRequest["actor"]>) {
    return this.usersService.getMe(actor.userId);
  }

  @Patch("me")
  @ApiOperation({ summary: "Update authenticated user profile and preferences" })
  updateMe(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateMe(actor.userId, dto);
  }
}
