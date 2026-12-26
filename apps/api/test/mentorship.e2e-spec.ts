import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

import { AppModule } from "../src/app.module";
import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { PrismaService } from "../src/database/prisma.service";

describe("Mentorship Room, Ratings & Availability E2E", () => {
  let app: INestApplication;
  const authCrypto = new AuthCryptoService();

  const booking = {
    id: "booking-1",
    mentorId: "mentor-1",
    studentId: "student-1",
    moduleId: "mod-1",
    startsAt: new Date("2026-12-30T10:00:00.000Z"),
    endsAt: new Date("2026-12-30T11:00:00.000Z"),
    status: "CONFIRMED",
    topic: "Graph Traversal",
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        checkHealth: () => Promise.resolve({ ok: true }),
        mentorBooking: {
          findMany: () => Promise.resolve([booking]),
          findUnique: ({ where }: { where: { id: string } }) =>
            Promise.resolve(where.id === booking.id ? booking : null),
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  function signToken(sub: string) {
    const secret =
      process.env.JWT_ACCESS_SECRET ||
      "unibridge-dev-only-jwt-secret-change-me-32ch";
    return authCrypto.signAccessToken(
      { sub, email: `${sub}@uom.lk`, role: "STUDENT", emailVerified: true },
      secret,
      120,
    );
  }

  it("returns mentor availability, enforces participant-only room access, and accepts ratings", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const studentToken = signToken("student-1");
    const outsiderToken = signToken("outsider-1");

    const availRes = await request(server)
      .get("/api/v1/mentors/mentor-1/availability")
      .set("Authorization", `Bearer ${studentToken}`)
      .expect(200);
    expect(availRes.body as unknown[]).toHaveLength(1);

    await request(server)
      .get("/api/v1/mentors/bookings/booking-1/room")
      .set("Authorization", `Bearer ${outsiderToken}`)
      .expect(403);

    const roomRes = await request(server)
      .get("/api/v1/mentors/bookings/booking-1/room")
      .set("Authorization", `Bearer ${studentToken}`)
      .expect(200);
    expect((roomRes.body as { roomUrl: string }).roomUrl).toContain("booking-1");

    const rateRes = await request(server)
      .post("/api/v1/mentors/bookings/booking-1/rating")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ rating: 5, comment: "Very helpful session" })
      .expect(201);
    expect((rateRes.body as { rating: number }).rating).toBe(5);
  });
});
