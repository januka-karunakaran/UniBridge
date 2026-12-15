# UniBridge

UniBridge is an AI + human-powered university learning ecosystem designed to help students organize course materials, receive source-grounded multilingual explanations (Simple English, Tamil, and Sinhala), plan assignments with academic integrity, connect with peer mentors, and track study goals.

## Current Foundation Status
- **Backend (`apps/api`):** NestJS + TypeScript workspace with typed Zod environment validation and `GET /api/v1/health/live` endpoint.
- **Web (`apps/web`):** Next.js App Router + React + Tailwind CSS foundation shell and typed cookie-aware `/api/v1` client.
- **Infrastructure (`infrastructure/`):** Docker Compose stacks for local development and isolated disposable testing (PostgreSQL 16 + `pgvector`, Redis 7.4, MinIO S3-compatible private storage).
- **CI/CD & Security (`.github/workflows/ci.yml`):** Automated repository hygiene, secret/pack protection, workspace lint/typecheck/build/unit/E2E checks, dependency vulnerability audit policy, and non-root container builds targeting `main`.
- **Planned next workspaces:** `apps/mobile` (React Native + Expo), `packages/` shared contracts, Prisma database schema & migrations, and domain modules.

## Quick Start
See [docs/onboarding.md](./docs/onboarding.md) for clean checkout setup, environment examples, Docker services, and verification commands.

## Repository Layout

```text
apps/
  api/            # NestJS + TypeScript backend API
  web/            # Next.js + TypeScript web application
  mobile/         # Planned React Native + Expo mobile application
packages/         # Planned shared API contracts and design tokens
docs/             # Architecture Decision Records, CI gate manifest, onboarding, security policies
infrastructure/   # Docker Compose dev/test stacks and database init scripts
scripts/ci/       # Repository hygiene, dependency audit, and CI verification runners
tests/ci/         # Baseline repository, ADR, infrastructure, and security checks
```

## Development Workflow

All changes are delivered through focused pull requests targeting `main` with full CI verification (`CI Gate`) required before merge.
