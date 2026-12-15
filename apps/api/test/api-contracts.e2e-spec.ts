import {
  Body,
  Controller,
  Get,
  type INestApplication,
  type MiddlewareConsumer,
  Module,
  type NestModule,
  Post,
  Query,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { IsString, MinLength } from "class-validator";
import request from "supertest";

import { configureApp } from "../src/app.bootstrap";
import type { ApiErrorEnvelope } from "../src/common/api-error.types";
import {
  buildPaginatedResponse,
  PaginationQueryDto,
} from "../src/common/pagination.dto";
import { RequestIdMiddleware } from "../src/common/request-id.middleware";
import { AppConfigModule } from "../src/config/app-config.module";

class CreateItemDto {
  @IsString()
  @MinLength(3)
  title!: string;
}

@Controller("contract-probe")
class ContractProbeController {
  @Get()
  list(@Query() query: PaginationQueryDto) {
    return buildPaginatedResponse([{ title: "Sample" }], 1, query);
  }

  @Post()
  create(@Body() dto: CreateItemDto) {
    return { created: dto.title };
  }

  @Get("boom")
  boom() {
    throw new Error("Database connection string leak_secret_999");
  }
}

@Module({
  imports: [AppConfigModule],
  controllers: [ContractProbeController],
})
class ContractProbeModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}

describe("API Contracts (/api/v1 validation, pagination, request IDs, errors)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({
      imports: [ContractProbeModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("generates and propagates X-Request-Id and enforces bounded pagination", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    const res1 = await request(server)
      .get("/api/v1/contract-probe?page=1&limit=10")
      .expect(200);
    expect(res1.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/i);
    expect(res1.body).toEqual({
      items: [{ title: "Sample" }],
      meta: {
        page: 1,
        limit: 10,
        totalItems: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });

    const res2 = await request(server)
      .get("/api/v1/contract-probe?page=0&limit=101")
      .set("X-Request-Id", "client-req-12345")
      .expect(400);
    expect(res2.headers["x-request-id"]).toBe("client-req-12345");
    const body2 = res2.body as ApiErrorEnvelope;
    expect(body2.error.code).toBe("VALIDATION_ERROR");
    expect(body2.error.requestId).toBe("client-req-12345");
    expect(body2.error.details?.map((d) => d.field).sort()).toEqual([
      "limit",
      "page",
    ]);
  });

  it("rejects unknown DTO properties and short strings with VALIDATION_ERROR", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    const res = await request(server)
      .post("/api/v1/contract-probe")
      .send({ title: "ab", unexpectedField: true })
      .expect(400);

    const body = res.body as ApiErrorEnvelope;
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.statusCode).toBe(400);
    expect(body.error.details?.some((d) => d.field === "unexpectedField")).toBe(
      true,
    );
    expect(body.error.details?.some((d) => d.field === "title")).toBe(true);
  });

  it("returns stable NOT_FOUND and redacted INTERNAL_ERROR envelopes", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    const notFound = await request(server)
      .get("/api/v1/does-not-exist")
      .expect(404);
    const notFoundBody = notFound.body as ApiErrorEnvelope;
    expect(notFoundBody.error.code).toBe("NOT_FOUND");
    expect(notFoundBody.error.statusCode).toBe(404);
    expect(notFoundBody.error.requestId).toBeTruthy();

    const boom = await request(server)
      .get("/api/v1/contract-probe/boom")
      .expect(500);
    const boomBody = boom.body as ApiErrorEnvelope;
    expect(boomBody.error.code).toBe("INTERNAL_ERROR");
    expect(boomBody.error.message).toBe("An unexpected internal error occurred");
    expect(JSON.stringify(boomBody)).not.toContain("leak_secret_999");
  });
});
