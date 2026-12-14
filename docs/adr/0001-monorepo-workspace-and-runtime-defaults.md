# ADR-0001: Monorepo Workspace and Runtime Defaults

## Status
Accepted

## Context
UniBridge requires a NestJS backend (`apps/api`), a Next.js web client (`apps/web`), a React Native + Expo mobile client (`apps/mobile`), and shared TypeScript contracts (`packages/contracts`). The baseline environment provides Node.js `v24.15.0` and `npm` `11.12.1` without `pnpm`.

## Decision
1. **Package manager & workspaces:** Use `npm` workspaces with a committed root `package-lock.json` and Node.js `24` LTS across local development and GitHub Actions CI.
2. **Backend:** Modular NestJS + TypeScript with versioned `/api/v1` REST routes, OpenAPI contract generation, DTO validation, Prisma ORM, PostgreSQL with `pgvector`, Redis + BullMQ, and Socket.IO gateway.
3. **Web frontend:** Next.js App Router + TypeScript + Tailwind CSS consuming typed `/api/v1` contracts.
4. **Mobile client:** React Native + Expo + Expo Router + TypeScript sharing non-DOM API contracts only, never importing Next.js server modules or backend secrets.
5. **Time & localization:** Persist all timestamps in UTC in PostgreSQL and format dates/times according to user locale (`en`, `si`, `ta`) and timezone (e.g., `Asia/Colombo` for Sri Lankan university pilots).

## Consequences
- Zero extra global package-manager installation is required for contributors or CI runners.
- Backend, web, and mobile builds share typed API contracts while keeping runtime dependencies isolated per workspace.
- Switching package managers later remains possible because standard `package.json` workspace declarations are used.
