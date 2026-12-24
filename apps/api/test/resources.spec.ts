import { ForbiddenException } from "@nestjs/common";
import { ResourceVisibility } from "@prisma/client";

import type { PrismaService } from "../src/database/prisma.service";
import { ResourcesService } from "../src/resources/resources.service";

describe("ResourcesService", () => {
  it("creates a private module resource by default", async () => {
    const create = jest.fn(() =>
      Promise.resolve({ id: "res-1", visibility: ResourceVisibility.PRIVATE }),
    );
    const prisma = { moduleResource: { create } } as unknown as PrismaService;
    const service = new ResourcesService(prisma);

    const created = await service.create("user-1", {
      moduleId: "11111111-1111-4111-8111-111111111111",
      title: "Week 1 Lecture Slides",
      kind: "slides",
    });
    expect(created.visibility).toBe(ResourceVisibility.PRIVATE);
  });

  it("blocks non-owners from reading PRIVATE resources", async () => {
    const prisma = {
      moduleResource: {
        findUnique: jest.fn(() =>
          Promise.resolve({
            id: "res-1",
            ownerId: "user-1",
            visibility: ResourceVisibility.PRIVATE,
          }),
        ),
      },
    } as unknown as PrismaService;
    const service = new ResourcesService(prisma);

    await expect(service.getByIdForActor("res-1", "user-2")).rejects.toThrow(
      ForbiddenException,
    );
  });
});
