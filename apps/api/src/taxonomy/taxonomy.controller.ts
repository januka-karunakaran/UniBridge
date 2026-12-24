import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";

import { PublicRoute } from "../authz/authz.decorators";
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
}
