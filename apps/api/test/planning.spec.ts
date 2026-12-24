import type { PrismaService } from "../src/database/prisma.service";
import { PlanningService } from "../src/planning/planning.service";

describe("PlanningService", () => {
  it("creates and lists study goals scoped to the authenticated user", async () => {
    const create = jest.fn(() =>
      Promise.resolve({ id: "goal-1", title: "Review Trees", targetHours: 4 }),
    );
    const findMany = jest.fn(() =>
      Promise.resolve([{ id: "goal-1", title: "Review Trees", targetHours: 4 }]),
    );
    const prisma = { studyGoal: { create, findMany } } as unknown as PrismaService;
    const service = new PlanningService(prisma);

    const created = await service.createGoal("user-1", {
      title: "Review Trees",
      targetHours: 4,
    });
    expect(created.id).toBe("goal-1");

    const list = await service.listGoals("user-1");
    expect(list).toHaveLength(1);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "user-1" } }),
    );
  });
});
