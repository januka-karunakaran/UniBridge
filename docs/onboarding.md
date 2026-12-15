# Developer Onboarding & Local Verification

## Prerequisites
- **Node.js 24+** (`node -v`) and **npm 11+** (`npm -v`)
- **Docker** & **Docker Compose** (`docker compose version`) for PostgreSQL/`pgvector`, Redis, and MinIO S3-compatible storage

## 1. Clean Checkout Setup
Install exact locked workspace dependencies from the repository root:

```bash
npm ci
```

Copy example environment files if customizing local overrides (never commit `.env` files):
- Root defaults: [.env.example](../.env.example)
- API defaults: [apps/api/.env.example](../apps/api/.env.example)
- Web defaults: [apps/web/.env.example](../apps/web/.env.example)
- Infrastructure defaults: [infrastructure/.env.example](../infrastructure/.env.example)

## 2. Start Local Backing Services
Start PostgreSQL 16 + `pgvector`, Redis 7.4, and MinIO (private bucket `unibridge-dev`):

```bash
docker compose -f infrastructure/docker-compose.yml --env-file infrastructure/.env.example up -d
```

For isolated disposable integration tests (`tmpfs` storage on ports `5433`, `6380`, `9002`), see [docs/infrastructure/local-services.md](./infrastructure/local-services.md).

## 3. Run Development Servers
In separate terminals from the repository root:

- **API (`apps/api`, port 4000):**
  ```bash
  npm run dev --workspace=@unibridge/api
  ```
  Verify liveness: `GET http://localhost:4000/api/v1/health/live`

- **Web (`apps/web`, port 3000):**
  ```bash
  npm run dev --workspace=@unibridge/web
  ```
  Open `http://localhost:3000` in your browser.

## 4. Verification & Preflight Commands
Run workspace checks locally before opening a PR:

```bash
npm run lint
npm run typecheck
npm run build
npm run test
npm run test:e2e --workspace=@unibridge/api
npm run test:e2e --workspace=@unibridge/web
npm run hygiene
npm run test:ci
node scripts/ci/check-dependency-audit.mjs
```

Note: `npm run test:e2e --workspace=@unibridge/web` requires Playwright Chromium (`npx --workspace=@unibridge/web playwright install chromium`).
