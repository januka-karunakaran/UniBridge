import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { CreateResourceDto } from "./dto/create-resource.dto";
import { FlagResourceDto, UpdateResourceDto } from "./dto/update-resource.dto";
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

  @Patch(":id")
  @ApiOperation({ summary: "Update a module resource (owner only)" })
  update(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: UpdateResourceDto,
  ) {
    return this.resourcesService.updateForOwner(id, actor.userId, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a module resource (owner only)" })
  remove(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
  ) {
    return this.resourcesService.deleteForOwner(id, actor.userId);
  }

  @Post(":id/flag")
  @ApiOperation({ summary: "Flag a visible module resource for moderation" })
  flag(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: FlagResourceDto,
  ) {
    return this.resourcesService.flagResource(id, actor.userId, dto);
  }
}
