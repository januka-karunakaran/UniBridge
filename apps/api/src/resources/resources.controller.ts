import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { CreateResourceDto } from "./dto/create-resource.dto";
import { ResourcesService } from "./resources.service";

@ApiTags("resources")
@ApiBearerAuth()
@Controller("resources")
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post()
  @ApiOperation({ summary: "Create a module resource" })
  create(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: CreateResourceDto,
  ) {
    return this.resourcesService.create(actor.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: "List module resources visible to the actor" })
  @ApiQuery({ name: "moduleId", required: false, type: String })
  list(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Query("moduleId") moduleId?: string,
  ) {
    return this.resourcesService.listForActor(actor.userId, moduleId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a module resource if visible to the actor" })
  getById(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
  ) {
    return this.resourcesService.getByIdForActor(id, actor.userId);
  }
}
