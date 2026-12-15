import {
  Controller,
  Get,
  type INestApplication,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestMiddleware,
  type NestModule,
  Param,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { NextFunction, Response } from "express";
import request from "supertest";

import { configureApp } from "../src/app.bootstrap";
import {
  CurrentActor,
  PublicRoute,
  RequireRoles,
  RequireVerifiedEmail,
} from "../src/authz/authz.decorators";
import { AuthzModule } from "../src/authz/authz.module";
import { AuthzService } from "../src/authz/authz.service";
import type { ActorIdentity, ActorRequest } from "../src/authz/authz.types";
import type { ApiErrorEnvelope } from "../src/common/api-error.types";
import { RequestIdMiddleware } from "../src/common/request-id.middleware";
import { AppConfigModule } from "../src/config/app-config.module";
import { PrismaModule } from "../src/database/prisma.module";
import { HealthModule } from "../src/health/health.module";

@Injectable()
class TestActorHeaderMiddleware implements NestMiddleware {
  use(req: ActorRequest, _res: Response, next: NextFunction): void {
    const raw = req.headers["x-test-actor"];
    if (typeof raw === "string" && raw.trim() !== "") {
      req.actor = JSON.parse(raw) as ActorIdentity;
    }
    next();
  }
}

@Controller("authz-probe")
class AuthzProbeController {
  constructor(private readonly authz: AuthzService) {}

  @PublicRoute()
  @Get("public")
  publicEndpoint() {
    return { ok: true };
  }

  @Get("protected")
  protectedEndpoint(@CurrentActor() actor: ActorIdentity) {
    return { userId: actor.userId };
  }

  @RequireVerifiedEmail()
  @Get("collaboration")
  collaborationEndpoint(@CurrentActor() actor: ActorIdentity) {
    return { userId: actor.userId };
  }

  @RequireRoles("ADMIN")
  @Get("admin")
  adminEndpoint(@CurrentActor() actor: ActorIdentity) {
    return { adminId: actor.userId };
  }

  @Get("owned/:ownerId")
  ownedEndpoint(
    @CurrentActor() actor: ActorIdentity,
    @Param("ownerId") ownerId: string,
  ) {
    this.authz.assertOwnerOrThrow(actor, ownerId);
    return { ownerId };
  }
}

@Module({
  imports: [AppConfigModule, PrismaModule, AuthzModule, HealthModule],
  controllers: [AuthzProbeController],
})
class AuthzProbeModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware, TestActorHeaderMiddleware).forRoutes("*");
  }
}

describe("DefaultDenyAuthGuard & AuthzService (e2e)", () => {
  let app: INestApplication;

  const studentActor: ActorIdentity = {
    userId: "student-1",
    emailVerified: true,
    status: "ACTIVE",
    roles: ["STUDENT"],
    universityId: "uni-1",
  };

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({
      imports: [AuthzProbeModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("allows explicit @PublicRoute() endpoints without an actor", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    await request(server).get("/api/v1/health/live").expect(200);
    await request(server).get("/api/v1/authz-probe/public").expect(200);
  });

  it("denies unauthenticated, suspended, and unverified actors fail-closed", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    const anon = await request(server)
      .get("/api/v1/authz-probe/protected")
      .expect(401);
    expect((anon.body as ApiErrorEnvelope).error.code).toBe("UNAUTHORIZED");

    const suspended = await request(server)
      .get("/api/v1/authz-probe/protected")
      .set(
        "x-test-actor",
        JSON.stringify({ ...studentActor, status: "SUSPENDED" }),
      )
      .expect(403);
    expect((suspended.body as ApiErrorEnvelope).error.code).toBe("FORBIDDEN");

    await request(server)
      .get("/api/v1/authz-probe/collaboration")
      .set(
        "x-test-actor",
        JSON.stringify({ ...studentActor, emailVerified: false }),
      )
      .expect(403);

    await request(server)
      .get("/api/v1/authz-probe/collaboration")
      .set("x-test-actor", JSON.stringify(studentActor))
      .expect(200);
  });

  it("enforces role checks and object ownership boundaries", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    await request(server)
      .get("/api/v1/authz-probe/admin")
      .set("x-test-actor", JSON.stringify(studentActor))
      .expect(403);

    await request(server)
      .get("/api/v1/authz-probe/admin")
      .set(
        "x-test-actor",
        JSON.stringify({ ...studentActor, roles: ["ADMIN"] }),
      )
      .expect(200);

    await request(server)
      .get("/api/v1/authz-probe/owned/other-user")
      .set("x-test-actor", JSON.stringify(studentActor))
      .expect(403);

    await request(server)
      .get("/api/v1/authz-probe/owned/student-1")
      .set("x-test-actor", JSON.stringify(studentActor))
      .expect(200);
  });
});
