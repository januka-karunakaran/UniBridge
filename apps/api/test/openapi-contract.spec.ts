import fs from "node:fs";
import path from "node:path";

import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";

import { configureApp } from "../src/app.bootstrap";
import { AppModule } from "../src/app.module";
import { buildOpenApiDocument } from "../src/openapi/openapi.builder";

describe("OpenAPI Contract Drift Check", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("matches published packages/contracts/openapi/openapi.v1.json with zero drift", () => {
    const generated = buildOpenApiDocument(app);
    const snapshotPath = path.resolve(
      __dirname,
      "../../../packages/contracts/openapi/openapi.v1.json",
    );
    expect(fs.existsSync(snapshotPath)).toBe(true);

    const published = JSON.parse(
      fs.readFileSync(snapshotPath, "utf8"),
    ) as ReturnType<typeof buildOpenApiDocument>;

    expect(generated).toEqual(published);
    expect(Object.keys(published.paths).sort()).toEqual([
      "/api/v1/auth/login",
      "/api/v1/auth/logout",
      "/api/v1/auth/me",
      "/api/v1/auth/password-reset/confirm",
      "/api/v1/auth/password-reset/request",
      "/api/v1/auth/refresh",
      "/api/v1/auth/register",
      "/api/v1/auth/verify-email",
      "/api/v1/glossary/terms",
      "/api/v1/glossary/translate",
      "/api/v1/health/live",
      "/api/v1/health/ready",
      "/api/v1/mentors/bookings",
      "/api/v1/mentors/bookings/me",
      "/api/v1/mentors/bookings/{id}/rating",
      "/api/v1/mentors/bookings/{id}/room",
      "/api/v1/mentors/{mentorId}/availability",
      "/api/v1/planning/assignments",
      "/api/v1/planning/goals",
      "/api/v1/planning/reminders",
      "/api/v1/resources",
      "/api/v1/resources/{id}",
      "/api/v1/resources/{id}/flag",
      "/api/v1/storage/presign-upload",
      "/api/v1/storage/{id}/download-url",
      "/api/v1/taxonomy/modules",
      "/api/v1/taxonomy/programmes",
      "/api/v1/taxonomy/seed",
      "/api/v1/taxonomy/universities",
      "/api/v1/tutor/ask",
      "/api/v1/tutor/threads",
      "/api/v1/users/me",
    ]);
  });
});
