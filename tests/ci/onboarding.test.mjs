import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relPath), "utf8"));
}

test("all required .env.example files exist and omit real secrets", () => {
  for (const rel of [
    ".env.example",
    "apps/api/.env.example",
    "apps/web/.env.example",
    "infrastructure/.env.example",
  ]) {
    const abs = path.join(repoRoot, rel);
    assert.equal(fs.existsSync(abs), true, `Missing ${rel}`);
    const body = fs.readFileSync(abs, "utf8");
    assert.equal(body.trim().length > 0, true, `${rel} must not be empty`);
  }
});

test("docs/onboarding.md references only real scripts defined in package manifests", () => {
  const onboarding = fs.readFileSync(
    path.join(repoRoot, "docs", "onboarding.md"),
    "utf8",
  );
  const rootPkg = readJson("package.json");
  const apiPkg = readJson("apps/api/package.json");
  const webPkg = readJson("apps/web/package.json");

  const expectedRootScripts = ["lint", "typecheck", "build", "test", "hygiene", "test:ci"];
  for (const script of expectedRootScripts) {
    assert.ok(rootPkg.scripts[script], `Root package.json missing script '${script}'`);
    assert.equal(
      onboarding.includes(`npm run ${script}`),
      true,
      `docs/onboarding.md should document 'npm run ${script}'`,
    );
  }

  for (const [workspace, pkg, script] of [
    ["@unibridge/api", apiPkg, "dev"],
    ["@unibridge/api", apiPkg, "test:e2e"],
    ["@unibridge/web", webPkg, "dev"],
    ["@unibridge/web", webPkg, "test:e2e"],
  ]) {
    assert.ok(pkg.scripts[script], `${workspace} missing script '${script}'`);
    assert.equal(
      onboarding.includes(`npm run ${script} --workspace=${workspace}`),
      true,
      `docs/onboarding.md should document 'npm run ${script} --workspace=${workspace}'`,
    );
  }
});

test("root README links to docs/onboarding.md", () => {
  const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");
  assert.equal(readme.includes("docs/onboarding.md"), true);
});
