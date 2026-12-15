# CI Security & Delivery Policy

## 1. Secret & Private Context Protection
- Repository hygiene ([scripts/ci/check-repo-hygiene.mjs](../../scripts/ci/check-repo-hygiene.mjs)) scans all tracked files on every PR and push to `main` for `.env` files, private key files, local development pack paths, and hardcoded credential patterns.
- [.dockerignore](../../.dockerignore) explicitly excludes `.git`, `.env*` (except `.env.example`), local pack files, progress ledgers, and test artifacts from container build contexts.

## 2. Dependency Vulnerability Policy
- Evaluated automatically by [scripts/ci/check-dependency-audit.mjs](../../scripts/ci/check-dependency-audit.mjs) against [docs/security/audit-exceptions.json](./audit-exceptions.json):
  - **Production runtime graph (`--omit=dev`):** fails on any unexcepted `moderate`, `high`, or `critical` vulnerability.
  - **Full workspace graph (including dev/test tooling):** fails on any unexcepted `high` or `critical` vulnerability.
- Exceptions are never silently suppressed via `|| true`; any temporary exception must record package name, severity, rationale, and an explicit non-expired ISO review date in `audit-exceptions.json`.

## 3. Container Build Hardening
- Both [apps/api/Dockerfile](../../apps/api/Dockerfile) and [apps/web/Dockerfile](../../apps/web/Dockerfile) use multi-stage `node:24-alpine` builds, `npm ci`, non-root `USER node`, HTTP health checks, and zero embedded secrets.
