import "reflect-metadata";
import fs from "node:fs";
import path from "node:path";

import { NestFactory } from "@nestjs/core";

import { configureApp } from "../app.bootstrap";
import { AppModule } from "../app.module";
import { buildOpenApiDocument } from "./openapi.builder";

async function exportOpenApi(): Promise<void> {
  process.env.NODE_ENV = process.env.NODE_ENV || "test";
  const app = await NestFactory.create(AppModule, { logger: false });
  configureApp(app);
  const document = buildOpenApiDocument(app);

  const outPath = path.resolve(
    __dirname,
    "../../../../packages/contracts/openapi/openapi.v1.json",
  );
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
  await app.close();
  console.log(`Exported OpenAPI v1 specification to ${outPath}`);
}

void exportOpenApi();
