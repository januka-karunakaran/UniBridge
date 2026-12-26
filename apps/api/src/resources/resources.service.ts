import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ResourceVisibility } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import type { CreateResourceDto } from "./dto/create-resource.dto";
import type { FlagResourceDto, UpdateResourceDto } from "./dto/update-resource.dto";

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

  async updateForOwner(id: string, actorUserId: string, dto: UpdateResourceDto) {
    const resource = await this.prisma.moduleResource.findUnique({
      where: { id },
    });
    if (!resource) {
      throw new NotFoundException("Resource not found.");
    }
    if (resource.ownerId !== actorUserId) {
      throw new ForbiddenException("Only the resource owner can update it.");
    }
    return this.prisma.moduleResource.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.visibility !== undefined ? { visibility: dto.visibility } : {}),
      },
    });
  }

  async deleteForOwner(id: string, actorUserId: string) {
    const resource = await this.prisma.moduleResource.findUnique({
      where: { id },
    });
    if (!resource) {
      throw new NotFoundException("Resource not found.");
    }
    if (resource.ownerId !== actorUserId) {
      throw new ForbiddenException("Only the resource owner can delete it.");
    }
    await this.prisma.moduleResource.delete({ where: { id } });
    return { deleted: true, id };
  }

  async flagResource(id: string, actorUserId: string, dto: FlagResourceDto) {
    const resource = await this.getByIdForActor(id, actorUserId);
    return {
      flagged: true,
      resourceId: resource.id,
      reportedBy: actorUserId,
      reason: dto.reason.trim(),
    };
  }
}
