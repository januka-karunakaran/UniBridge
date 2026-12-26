import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";

import { PublicRoute, RequireRoles } from "../authz/authz.decorators";
import {
  CreateModuleDto,
  CreateProgrammeDto,
  CreateUniversityDto,
} from "./dto/taxonomy-admin.dto";
import { TaxonomyService } from "./taxonomy.service";

@ApiTags("taxonomy")
@Controller("taxonomy")
export class TaxonomyController {
  constructor(private readonly taxonomyService: TaxonomyService) {}

  @PublicRoute()
  @Get("universities")
  @ApiOperation({ summary: "List universities and their programmes" })
  listUniversities() {
    return this.taxonomyService.listUniversities();
  }

  @PublicRoute()
  @Get("modules")
  @ApiOperation({ summary: "List academic modules, optionally filtered by programme" })
  @ApiQuery({ name: "programmeId", required: false, type: String })
  listModules(@Query("programmeId") programmeId?: string) {
    return this.taxonomyService.listModules(programmeId);
  }

  @ApiBearerAuth()
  @RequireRoles("ADMIN")
  @Post("universities")
  @ApiOperation({ summary: "Create a university (admin only)" })
  createUniversity(@Body() dto: CreateUniversityDto) {
    return this.taxonomyService.createUniversity(dto);
  }

  @ApiBearerAuth()
  @RequireRoles("ADMIN")
  @Post("programmes")
  @ApiOperation({ summary: "Create a programme (admin only)" })
  createProgramme(@Body() dto: CreateProgrammeDto) {
    return this.taxonomyService.createProgramme(dto);
  }

  @ApiBearerAuth()
  @RequireRoles("ADMIN")
  @Post("modules")
  @ApiOperation({ summary: "Create an academic module (admin only)" })
  createModule(@Body() dto: CreateModuleDto) {
    return this.taxonomyService.createModule(dto);
  }

  @ApiBearerAuth()
  @RequireRoles("ADMIN")
  @Post("seed")
  @ApiOperation({ summary: "Seed default Sri Lankan university taxonomy (admin only)" })
  seedDefaultTaxonomy() {
    return this.taxonomyService.seedDefaultTaxonomy();
  }
}
