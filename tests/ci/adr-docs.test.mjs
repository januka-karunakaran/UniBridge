import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const adrDir = path.join(repoRoot, "docs", "adr");

test("repository inventory document exists with expected sections", () => {
  const inventoryPath = path.join(repoRoot, "docs", "architecture", "inventory.md");
  assert.equal(fs.existsSync(inventoryPath), true);
  const content = fs.readFileSync(inventoryPath, "utf8");
  assert.match(content, /## 1\. Current Repository State/);
  assert.match(content, /## 2\. Directory Layout/);
  assert.match(content, /## 3\. Target Tooling & Runtime Environment/);
});

test("all ADR files have required sections and are indexed in docs/adr/README.md", () => {
  const indexContent = fs.readFileSync(path.join(adrDir, "README.md"), "utf8");
  const adrFiles = fs
    .readdirSync(adrDir)
    .filter((name) => /^\d{4}-.*\.md$/.test(name))
    .sort();

  assert.equal(adrFiles.length >= 5, true, "Expected at least 5 ADR documents");

  for (const fileName of adrFiles) {
    assert.equal(
      indexContent.includes(fileName),
      true,
      `docs/adr/README.md must link to ${fileName}`,
    );
    const body = fs.readFileSync(path.join(adrDir, fileName), "utf8");
    for (const heading of ["## Status", "## Context", "## Decision", "## Consequences"]) {
      assert.equal(
        body.includes(heading),
        true,
        `${fileName} is missing required section ${heading}`,
      );
    }
  }
});
