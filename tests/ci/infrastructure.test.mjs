import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const infraDir = path.join(repoRoot, "infrastructure");

test("postgres init SQL enables vector and pgcrypto extensions", () => {
  const sql = fs.readFileSync(
    path.join(infraDir, "postgres", "init", "01-extensions.sql"),
    "utf8",
  );
  assert.match(sql, /CREATE EXTENSION IF NOT EXISTS vector;/i);
  assert.match(sql, /CREATE EXTENSION IF NOT EXISTS pgcrypto;/i);
});

test("dev and test compose manifests bind loopback, pin image tags, and enforce private buckets", () => {
  const devCompose = fs.readFileSync(
    path.join(infraDir, "docker-compose.yml"),
    "utf8",
  );
  const testCompose = fs.readFileSync(
    path.join(infraDir, "docker-compose.test.yml"),
    "utf8",
  );

  for (const [label, content] of [
    ["docker-compose.yml", devCompose],
    ["docker-compose.test.yml", testCompose],
  ]) {
    assert.equal(
      /:latest\b/i.test(content),
      false,
      `${label} must pin explicit image versions instead of :latest`,
    );
    assert.match(content, /127\.0\.0\.1:/, `${label} must bind ports to loopback`);
    assert.match(content, /healthcheck:/, `${label} must define healthchecks`);
    assert.match(
      content,
      /mc anonymous set none/,
      `${label} must keep S3 buckets private`,
    );
  }

  assert.match(testCompose, /tmpfs:/, "test compose should use ephemeral tmpfs storage");
  assert.match(testCompose, /5433\}:5432/);
  assert.match(testCompose, /6380\}:6379/);
  assert.match(testCompose, /9002\}:9000/);
});

test("infrastructure/.env.example defines expected dev and test variables", () => {
  const envExample = fs.readFileSync(path.join(infraDir, ".env.example"), "utf8");
  for (const key of [
    "POSTGRES_USER=",
    "POSTGRES_DB=",
    "POSTGRES_PORT=5432",
    "TEST_POSTGRES_PORT=5433",
    "REDIS_PORT=6379",
    "TEST_REDIS_PORT=6380",
    "MINIO_BUCKET=unibridge-dev",
    "TEST_MINIO_BUCKET=unibridge-test",
  ]) {
    assert.equal(envExample.includes(key), true, `Missing ${key} in .env.example`);
  }
});
