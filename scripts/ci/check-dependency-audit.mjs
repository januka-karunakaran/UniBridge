import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SEVERITY_RANK = {
  info: 0,
  low: 1,
  moderate: 2,
  high: 3,
  critical: 4,
};

/**
 * Evaluates an npm audit JSON report against the agreed severity threshold and
 * non-expired documented exceptions.
 */
export function evaluateAuditReport({
  report,
  failSeverities,
  exceptions = [],
  now = new Date(),
  scopeLabel = "full",
}) {
  const errors = [];
  const warnings = [];
  const activeExceptions = new Map();

  for (const exc of exceptions) {
    if (!exc || typeof exc.package !== "string" || typeof exc.expiresAt !== "string") {
      errors.push(`Invalid exception entry in audit-exceptions.json: ${JSON.stringify(exc)}`);
      continue;
    }
    const expiry = new Date(exc.expiresAt);
    if (Number.isNaN(expiry.getTime()) || expiry <= now) {
      errors.push(`Expired or invalid audit exception for ${exc.package} (expiresAt=${exc.expiresAt})`);
      continue;
    }
    activeExceptions.set(exc.package, exc);
  }

  const vulnerabilities = report?.vulnerabilities ?? {};
  const thresholdSet = new Set(failSeverities);

  for (const [pkgName, vuln] of Object.entries(vulnerabilities)) {
    const severity = String(vuln?.severity ?? "info").toLowerCase();
    if (!thresholdSet.has(severity)) {
      if ((SEVERITY_RANK[severity] ?? 0) >= SEVERITY_RANK.low) {
        warnings.push(`[${scopeLabel}] ${pkgName} (${severity}, direct=${Boolean(vuln?.isDirect)})`);
      }
      continue;
    }

    const exc = activeExceptions.get(pkgName);
    if (exc && (exc.scope === scopeLabel || exc.scope === "all")) {
      warnings.push(
        `[${scopeLabel}] Exempted ${pkgName} (${severity}) until ${exc.expiresAt}: ${exc.reason ?? "documented"}`,
      );
      continue;
    }

    errors.push(
      `[${scopeLabel}] Disallowed ${severity} vulnerability in '${pkgName}' (direct=${Boolean(vuln?.isDirect)})`,
    );
  }

  return {
    ok: errors.length === 0,
    counts: report?.metadata?.vulnerabilities ?? {},
    errors,
    warnings,
  };
}

function runNpmAuditJson(repoRoot, extraArgs) {
  const res =
    process.platform === "win32"
      ? spawnSync(
          process.env.ComSpec ?? "cmd.exe",
          ["/d", "/s", "/c", `npm audit --json ${extraArgs.join(" ")}`.trim()],
          { cwd: repoRoot, encoding: "utf8" },
        )
      : spawnSync("npm", ["audit", "--json", ...extraArgs], {
          cwd: repoRoot,
          encoding: "utf8",
        });
  if (!res.stdout || res.stdout.trim().length === 0) {
    throw new Error(`npm audit returned empty output (status=${res.status}): ${res.stderr}`);
  }
  return JSON.parse(res.stdout);
}

function main() {
  const repoRoot = process.cwd();
  const policyPath = path.join(repoRoot, "docs", "security", "audit-exceptions.json");
  const policyFile = JSON.parse(fs.readFileSync(policyPath, "utf8"));

  const prodReport = runNpmAuditJson(repoRoot, ["--omit=dev"]);
  const fullReport = runNpmAuditJson(repoRoot, []);

  const prodResult = evaluateAuditReport({
    report: prodReport,
    failSeverities: policyFile.policy.failOnProductionSeverity,
    exceptions: policyFile.exceptions,
    scopeLabel: "prod",
  });
  const fullResult = evaluateAuditReport({
    report: fullReport,
    failSeverities: policyFile.policy.failOnFullGraphSeverity,
    exceptions: policyFile.exceptions,
    scopeLabel: "full",
  });

  console.log("Production dependency vulnerability counts:", JSON.stringify(prodResult.counts));
  console.log("Full workspace vulnerability counts:", JSON.stringify(fullResult.counts));

  const allWarnings = [...prodResult.warnings, ...fullResult.warnings];
  if (allWarnings.length > 0) {
    console.log(`Advisory notices (${allWarnings.length}):`);
    for (const notice of allWarnings) {
      console.log(` - ${notice}`);
    }
  }

  const allErrors = [...prodResult.errors, ...fullResult.errors];
  if (allErrors.length > 0) {
    console.error("Dependency security audit failed policy:");
    for (const err of allErrors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }

  console.log("Dependency audit passed agreed security policy.");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
