import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ResourceVisibility } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import type { CreateResourceDto } from "./dto/create-resource.dto";

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  create(ownerId: string, dto: CreateResourceDto) {
    return this.prisma.moduleResource.create({
      data: {
        ownerId,
        moduleId: dto.moduleId,
        assetId: dto.assetId,
        title: dto.title.trim(),
        kind: dto.kind.trim(),
        visibility: dto.visibility ?? ResourceVisibility.PRIVATE,
      },
    });
  }

  listForActor(actorUserId: string, moduleId?: string) {
    return this.prisma.moduleResource.findMany({
      where: {
        ...(moduleId ? { moduleId } : {}),
        OR: [
          { ownerId: actorUserId },
          { visibility: ResourceVisibility.MODULE },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getByIdForActor(id: string, actorUserId: string) {
    const resource = await this.prisma.moduleResource.findUnique({
      where: { id },
    });
    if (!resource) {
      throw new NotFoundException("Resource not found.");
    }
    if (
      resource.visibility === ResourceVisibility.PRIVATE &&
      resource.ownerId !== actorUserId
    ) {
      throw new ForbiddenException("Access to private resource denied.");
    }
    return resource;
  }
}
