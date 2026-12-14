import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  checkConflictMarkers,
  checkSecretPatterns,
  checkTrackedPaths,
  runHygieneChecks,
  validateGateManifest,
} from "../../scripts/ci/check-repo-hygiene.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");

test("checkTrackedPaths permits normal project files and .env.example", () => {
  const errors = checkTrackedPaths([
    "README.md",
    ".github/workflows/ci.yml",
    ".env.example",
    "apps/api/src/main.ts",
  ]);
  assert.deepEqual(errors, []);
});

test("checkTrackedPaths rejects local pack files, .env, and private keys", () => {
  const errors = checkTrackedPaths([
    "UniBridge_Local_Development_Pack/06_PROGRESS.json",
    "docs/UniBridge_SRS_v1.0.docx",
    ".env",
    "apps/api/.env.local",
    "certs/server.pem",
  ]);
  assert.equal(errors.length, 5);
});

test("checkSecretPatterns flags hardcoded credentials and allows clean text", () => {
  assert.deepEqual(checkSecretPatterns("README.md", "# UniBridge\n"), []);
  const fakeToken = `${"gh"}${"p_"}abcdefghijklmnopqrstuvwxyz123456`;
  const flagged = checkSecretPatterns("leak.txt", `token=${fakeToken}`);
  assert.equal(flagged.length, 1);
});

test("checkConflictMarkers flags unresolved merge markers", () => {
  assert.deepEqual(checkConflictMarkers("clean.ts", "export const x = 1;\n"), []);
  const marker = `${"<".repeat(7)} HEAD\nfoo\n${"=".repeat(7)}\nbar\n${">".repeat(7)} main\n`;
  assert.equal(checkConflictMarkers("dirty.ts", marker).length, 1);
});

test("validateGateManifest enforces required structure", () => {
  assert.equal(validateGateManifest(null).length > 0, true);
  assert.equal(
    validateGateManifest({
      schemaVersion: 1,
      aggregatorJob: "ci-gate",
      gates: [
        {
          id: "repo-hygiene",
          jobName: "Repository Hygiene",
          status: "active",
          applicability: "always",
        },
      ],
    }).length,
    0,
  );
});

test("runHygieneChecks passes on the current repository", () => {
  const result = runHygieneChecks(repoRoot);
  assert.equal(result.ok, true, `Unexpected hygiene errors: ${result.errors.join("; ")}`);
  assert.equal(result.checkedFiles >= 11, true);
});
