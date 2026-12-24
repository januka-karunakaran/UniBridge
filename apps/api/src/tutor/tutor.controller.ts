import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { AskTutorDto } from "./dto/ask-tutor.dto";
import { TutorService } from "./tutor.service";

@ApiTags("tutor")
@ApiBearerAuth()
@Controller("tutor")
export class TutorController {
  constructor(private readonly tutorService: TutorService) {}

  @Post("ask")
  @ApiOperation({ summary: "Ask the source-grounded multilingual AI tutor" })
  ask(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: AskTutorDto,
  ) {
    return this.tutorService.ask(actor.userId, dto);
  }
}
