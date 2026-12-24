import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentActor } from "../authz/authz.decorators";
import type { ActorRequest } from "../authz/authz.types";
import { PresignUploadDto } from "./dto/presign-upload.dto";
import { StorageService } from "./storage.service";

@ApiTags("storage")
@ApiBearerAuth()
@Controller("storage")
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post("presign-upload")
  @ApiOperation({ summary: "Create private storage asset and presigned upload URL" })
  presignUpload(
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
    @Body() dto: PresignUploadDto,
  ) {
    return this.storageService.presignUpload(actor.userId, dto);
  }

  @Get(":id/download-url")
  @ApiOperation({ summary: "Get short-lived signed download URL for authorized asset" })
  getDownloadUrl(
    @Param("id") id: string,
    @CurrentActor() actor: NonNullable<ActorRequest["actor"]>,
  ) {
    return this.storageService.getSignedDownloadUrl(id, actor.userId);
  }
}
