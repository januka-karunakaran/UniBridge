# UniBridge

UniBridge is a planned AI + human-powered university learning ecosystem designed to help students organize course materials, receive source-grounded multilingual explanations, plan assignments with academic integrity, connect with peer mentors, and track study goals.

> **Repository status (Phase 00 bootstrap):** This repository contains only the initial directory layout and baseline configuration files. No application code, database schema, infrastructure manifests, or CI workflows are implemented yet.

## Planned Architecture

- **Backend API & Background Workers (`apps/api`):** NestJS + TypeScript modular backend
- **Web Client (`apps/web`):** Next.js + TypeScript web application
- **Mobile Client (`apps/mobile`):** React Native + Expo (Android/iOS) application
- **Shared Packages (`packages`):** Shared API contracts, types, and non-platform utilities
- **Database & Vector Search:** PostgreSQL with Prisma ORM and `pgvector`
- **Queues & Caching:** Redis + BullMQ for asynchronous document processing and jobs
- **Object Storage:** S3-compatible private storage for uploaded course resources
- **CI/CD:** GitHub Actions workflows targeting `main` (planned for the first implementation PR)

## Repository Layout

```text
apps/
  api/          # Planned NestJS backend and worker entry points
  web/          # Planned Next.js web application
  mobile/       # Planned React Native + Expo mobile application
packages/       # Planned shared contracts and packages
docs/           # Planned architecture and developer documentation
infrastructure/ # Planned local/staging infrastructure and container definitions
tests/          # Planned cross-app integration and end-to-end test suites
```

## Development Workflow

All implementation work will be delivered through focused pull requests targeting `main`, starting with establishing the CI baseline before building out application modules.
