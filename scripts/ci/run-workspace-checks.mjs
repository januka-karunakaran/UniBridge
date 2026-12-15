import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const repoRoot = process.cwd();

const components = [
  { name: "api", manifest: "apps/api/package.json" },
  { name: "web", manifest: "apps/web/package.json" },
  { name: "mobile", manifest: "apps/mobile/package.json" },
];

for (const component of components) {
  const exists = fs.existsSync(path.join(repoRoot, component.manifest));
  console.log(
    `Component ${component.name}: ${exists ? "present (checked in dedicated CI job)" : "not yet initialized (N/A)"}`,
  );
}

const ciTestFiles = fs
  .readdirSync(path.join(repoRoot, "tests", "ci"))
  .filter((name) => name.endsWith(".test.mjs"))
  .map((name) => path.join("tests", "ci", name));

if (ciTestFiles.length === 0) {
  console.error("Expected at least one CI baseline test file in tests/ci/.");
  process.exit(1);
}

execFileSync(process.execPath, ["--test", ...ciTestFiles], {
  cwd: repoRoot,
  stdio: "inherit",
});
