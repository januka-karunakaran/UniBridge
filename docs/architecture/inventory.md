# UniBridge Repository Inventory

Recorded at repository bootstrap baseline (`FEAT-001-001`).

## 1. Current Repository State
- **Remote:** `https://github.com/januka-karunakaran/UniBridge.git`
- **Default branch:** `main`
- **Branch protection:** Not currently enabled (`GET /repos/januka-karunakaran/UniBridge/branches/main/protection` returned HTTP 404; `/rulesets` returned `[]`). Recommended protection rules are documented in [docs/ci/branch-protection.md](../ci/branch-protection.md).
- **CI workflow:** [.github/workflows/ci.yml](../../.github/workflows/ci.yml) runs `Repository Hygiene`, `Workspace Baseline Checks`, and the `CI Gate` aggregator on `pull_request` targeting `main` and `push` to `main`.

## 2. Directory Layout
| Path | Current State | Planned Role |
|---|---|---|
| `apps/api` | Placeholder (`.gitkeep`) | NestJS + TypeScript modular backend & BullMQ worker entry points |
| `apps/web` | Placeholder (`.gitkeep`) | Next.js App Router + TypeScript web application |
| `apps/mobile` | Placeholder (`.gitkeep`) | React Native + Expo + TypeScript Android/iOS application |
| `packages` | Placeholder (`.gitkeep`) | Shared OpenAPI/DTO contracts, semantic design tokens, shared validation types |
| `docs` | CI docs + ADRs | Architecture Decision Records, CI gate manifest, onboarding, runbooks |
| `infrastructure` | Placeholder (`.gitkeep`) | Docker Compose local services (PostgreSQL/pgvector, Redis, S3-compatible storage), Dockerfiles |
| `tests` | `tests/ci/` baseline tests | Cross-app integration, security, and CI verification suites |
| `scripts/ci` | Hygiene & workspace runners | Deterministic CI verification scripts |

## 3. Target Tooling & Runtime Environment
- **Node.js:** `24.x` (verified locally on `v24.15.0`; `npm` `11.12.1`; `pnpm` is not installed in the baseline environment, so `npm` workspaces with `package-lock.json` is the chosen monorepo workspace mechanism)
- **Container runtime:** Docker CLI `29.6.1` available locally for local service orchestration
- **Backend stack (planned):** NestJS, TypeScript, Prisma ORM, PostgreSQL with `pgvector`, Redis + BullMQ, Socket.IO, S3-compatible storage, Jest + Supertest
- **Web stack (planned):** Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, Playwright E2E
- **Mobile stack (planned):** React Native + Expo, Expo Router, TypeScript, SecureStore, React Native Testing Library
