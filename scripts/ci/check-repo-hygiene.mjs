import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REQUIRED_ROOT_FILES = [
  ".editorconfig",
  ".gitattributes",
  ".gitignore",
  "README.md",
];

const FORBIDDEN_PATH_PATTERNS = [
  /(^|\/)UniBridge_Local_Development_Pack(\/|$)/i,
  /(^|\/)UniBridge_Web_Mobile_Addon(\/|$)/i,
  /UniBridge_SRS.*\.docx$/i,
  /(^|\/)00_MASTER_PROTOCOL\.md$/i,
  /(^|\/)01_SRS_TEXT\.md$/i,
  /(^|\/)06_PROGRESS\.json$/i,
  /(^|\/)TASK_REGISTER\.csv$/i,
  /(^|\/)DAILY_PROMPT.*\.txt$/i,
  /(^|\/)INITIAL_BOOTSTRAP.*\.txt$/i,
  /(^|\/)BUG_FIX_PROMPT\.txt$/i,
  /(^|\/)\.env(\.(?!example$).+)?$/i,
  /\.(pem|key|p12|jks|keystore|mobileprovision)$/i,
];

const SECRET_PATTERNS = [
  { name: "GitHub token", regex: new RegExp(`${"gh"}[pousr]_[A-Za-z0-9_]{20,}`) },
  { name: "AWS access key", regex: new RegExp(`${"AK"}${"IA"}[0-9A-Z]{16}`) },
  { name: "Provider API key", regex: new RegExp(`\\b${"sk"}-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}\\b`) },
  {
    name: "Private key block",
    regex: new RegExp(`-----BEGIN (?:RSA |EC |OPENSSH |DSA )?${"PRIVATE KEY"}-----`),
  },
];

const CONFLICT_MARKER_REGEX = new RegExp(
  `^(?:${"<".repeat(7)} |${"=".repeat(7)}$|${">".repeat(7)} )`,
  "m",
);

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".pdf",
  ".woff",
  ".woff2",
  ".docx",
  ".zip",
]);

/**
 * Validates that no forbidden local-pack, environment, or secret-key paths are tracked.
 * @param {string[]} trackedFiles
 * @returns {string[]}
 */
export function checkTrackedPaths(trackedFiles) {
  const errors = [];
  for (const filePath of trackedFiles) {
    const normalized = filePath.replaceAll("\\", "/");
    for (const pattern of FORBIDDEN_PATH_PATTERNS) {
      if (pattern.test(normalized)) {
        errors.push(`Forbidden tracked path: ${normalized}`);
        break;
      }
    }
  }
  return errors;
}

/**
 * Scans text content for obvious hardcoded secret patterns.
 * @param {string} filePath
 * @param {string} content
 * @returns {string[]}
 */
export function checkSecretPatterns(filePath, content) {
  const errors = [];
  for (const { name, regex } of SECRET_PATTERNS) {
    if (regex.test(content)) {
      errors.push(`Potential ${name} detected in ${filePath}`);
    }
  }
  return errors;
}

/**
 * Checks text content for unresolved Git merge conflict markers.
 * @param {string} filePath
 * @param {string} content
 * @returns {string[]}
 */
export function checkConflictMarkers(filePath, content) {
  if (CONFLICT_MARKER_REGEX.test(content)) {
    return [`Unresolved merge conflict marker detected in ${filePath}`];
  }
  return [];
}

/**
 * Validates the CI gate manifest schema and required fields.
 * @param {unknown} manifest
 * @returns {string[]}
 */
export function validateGateManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== "object") {
    return ["Gate manifest must be a JSON object."];
  }
  if (typeof manifest.schemaVersion !== "number" || manifest.schemaVersion < 1) {
    errors.push("Gate manifest requires numeric schemaVersion >= 1.");
  }
  if (manifest.aggregatorJob !== "ci-gate") {
    errors.push("Gate manifest aggregatorJob must be 'ci-gate'.");
  }
  if (!Array.isArray(manifest.gates) || manifest.gates.length === 0) {
    errors.push("Gate manifest must define a non-empty gates array.");
    return errors;
  }
  for (const gate of manifest.gates) {
    if (!gate || typeof gate !== "object") {
      errors.push("Each gate entry must be an object.");
      continue;
    }
    for (const field of ["id", "jobName", "status", "applicability"]) {
      if (typeof gate[field] !== "string" || gate[field].trim() === "") {
        errors.push(`Gate entry missing required string field '${field}'.`);
      }
    }
  }
  return errors;
}

/**
 * Executes all repository hygiene checks for the given repository root.
 * @param {string} repoRoot
 * @returns {{ ok: boolean, checkedFiles: number, errors: string[] }}
 */
export function runHygieneChecks(repoRoot) {
  const errors = [];

  for (const relPath of REQUIRED_ROOT_FILES) {
    const absPath = path.join(repoRoot, relPath);
    if (!fs.existsSync(absPath) || fs.statSync(absPath).size === 0) {
      errors.push(`Missing or empty required root file: ${relPath}`);
    }
  }

  const rawTracked = execFileSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const trackedFiles = rawTracked.split("\0").filter(Boolean);
  errors.push(...checkTrackedPaths(trackedFiles));

  for (const relPath of trackedFiles) {
    const absPath = path.join(repoRoot, relPath);
    if (!fs.existsSync(absPath)) {
      continue;
    }
    const ext = path.extname(relPath).toLowerCase();
    if (BINARY_EXTENSIONS.has(ext)) {
      continue;
    }
    const content = fs.readFileSync(absPath, "utf8");
    errors.push(...checkSecretPatterns(relPath, content));
    errors.push(...checkConflictMarkers(relPath, content));

    if (ext === ".json") {
      try {
        JSON.parse(content);
      } catch (err) {
        errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
      }
    }
  }

  const manifestPath = path.join(repoRoot, "docs", "ci", "gate-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    errors.push("Missing docs/ci/gate-manifest.json");
  } else {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      errors.push(...validateGateManifest(manifest));
    } catch (err) {
      errors.push(`Unable to parse docs/ci/gate-manifest.json: ${err.message}`);
    }
  }

  return {
    ok: errors.length === 0,
    checkedFiles: trackedFiles.length,
    errors,
  };
}

function main() {
  const repoRoot = process.cwd();
  const result = runHygieneChecks(repoRoot);
  if (!result.ok) {
    console.error("Repository hygiene checks failed:");
    for (const err of result.errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }
  console.log(
    `Repository hygiene checks passed (${result.checkedFiles} tracked files inspected).`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
