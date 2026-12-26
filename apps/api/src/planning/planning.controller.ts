import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { CreateAssignmentDto } from "./dto/create-assignment.dto";
import { CreateStudyGoalDto } from "./dto/create-study-goal.dto";
import { PlanningService } from "./planning.service";

@ApiTags("planning")
@ApiBearerAuth()
@Controller("planning")
export class PlanningController {
  constructor(private readonly planningService: PlanningService) {}

  @Post("goals")
  @ApiOperation({ summary: "Create a weekly study goal" })
  createGoal(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: CreateStudyGoalDto,
  ) {
    return this.planningService.createGoal(actor.userId, dto);
  }

  @Get("goals")
  @ApiOperation({ summary: "List study goals for the authenticated user" })
  listGoals(@CurrentActor() actor: NonNullable<ActorRequest["actor"]>) {
    return this.planningService.listGoals(actor.userId);
  }

  @Post("assignments")
  @ApiOperation({ summary: "Create an assignment deadline for the authenticated user" })
  createAssignment(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: CreateAssignmentDto,
  ) {
    return this.planningService.createAssignment(actor.userId, dto);
  }

  @Get("assignments")
  @ApiOperation({ summary: "List assignments for the authenticated user" })
  listAssignments(@CurrentActor() actor: NonNullable<ActorRequest["actor"]>) {
    return this.planningService.listAssignments(actor.userId);
  }

  @Get("reminders")
  @ApiOperation({ summary: "List upcoming assignment and study goal reminders" })
  listReminders(@CurrentActor() actor: NonNullable<ActorRequest["actor"]>) {
    return this.planningService.listReminders(actor.userId);
  }
}
