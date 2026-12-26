import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";

import { PublicRoute } from "../authz/authz.decorators";
import { TranslateGlossaryDto } from "./dto/translate-glossary.dto";
import { GlossaryService } from "./glossary.service";

@ApiTags("glossary")
@Controller("glossary")
export class GlossaryController {
  constructor(private readonly glossaryService: GlossaryService) {}

  @PublicRoute()
  @Get("terms")
  @ApiOperation({ summary: "List multilingual academic terminology glossary" })
  @ApiQuery({ name: "language", required: false, enum: ["en", "ta", "si"] })
  listTerms(@Query("language") language?: "en" | "ta" | "si") {
    return this.glossaryService.listTerms(language);
  }

  @ApiBearerAuth()
  @Post("translate")
  @ApiOperation({ summary: "Translate study text while preserving technical glossary terms" })
  translate(@Body() dto: TranslateGlossaryDto) {
    return this.glossaryService.translateWithGlossary(dto);
  }
}
