import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { evaluateAuditReport } from "../../scripts/ci/check-dependency-audit.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");

test(".dockerignore excludes private pack, secrets, and build artifacts", () => {
  const content = fs.readFileSync(path.join(repoRoot, ".dockerignore"), "utf8");
  for (const required of [
    "UniBridge_Local_Development_Pack",
    "UniBridge_Web_Mobile_Addon",
    "06_PROGRESS.json",
    "TASK_REGISTER.csv",
    "*.docx",
    ".env",
    "node_modules",
    ".git",
  ]) {
    assert.equal(content.includes(required), true, `.dockerignore must exclude ${required}`);
  }
});

test("Dockerfiles use non-root node:24-alpine runtime and healthchecks", () => {
  for (const rel of ["apps/api/Dockerfile", "apps/web/Dockerfile"]) {
    const df = fs.readFileSync(path.join(repoRoot, rel), "utf8");
    assert.match(df, /^FROM node:24-alpine/m, `${rel} must use pinned node:24-alpine`);
    assert.match(df, /^USER node$/m, `${rel} must run as non-root USER node`);
    assert.match(df, /^HEALTHCHECK /m, `${rel} must define a HEALTHCHECK`);
    assert.doesNotMatch(df, /JWT_ACCESS_SECRET=/i, `${rel} must not embed secrets`);
  }
});

test("evaluateAuditReport enforces severity thresholds and exception expiry", () => {
  const cleanReport = {
    metadata: { vulnerabilities: { low: 1, moderate: 0, high: 0, critical: 0 } },
    vulnerabilities: {
      minimatch: { severity: "low", isDirect: false },
    },
  };
  assert.equal(
    evaluateAuditReport({
      report: cleanReport,
      failSeverities: ["moderate", "high", "critical"],
      scopeLabel: "prod",
    }).ok,
    true,
  );

  const highReport = {
    metadata: { vulnerabilities: { high: 1 } },
    vulnerabilities: {
      badpkg: { severity: "high", isDirect: true },
    },
  };
  assert.equal(
    evaluateAuditReport({
      report: highReport,
      failSeverities: ["high", "critical"],
      scopeLabel: "full",
    }).ok,
    false,
  );

  const validException = evaluateAuditReport({
    report: highReport,
    failSeverities: ["high", "critical"],
    scopeLabel: "full",
    now: new Date("2026-12-15T00:00:00Z"),
    exceptions: [
      {
        package: "badpkg",
        scope: "full",
        reason: "Waiting on upstream release",
        expiresAt: "2027-01-15T00:00:00Z",
      },
    ],
  });
  assert.equal(validException.ok, true);

  const expiredException = evaluateAuditReport({
    report: highReport,
    failSeverities: ["high", "critical"],
    scopeLabel: "full",
    now: new Date("2026-12-15T00:00:00Z"),
    exceptions: [
      {
        package: "badpkg",
        scope: "full",
        reason: "Expired",
        expiresAt: "2026-12-01T00:00:00Z",
      },
    ],
  });
  assert.equal(expiredException.ok, false);
});
