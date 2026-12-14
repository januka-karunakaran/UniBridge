# ADR-0004: Data Retention, Backup, Hosting, and Pilot Load Targets

## Status
Proposed (Pending External Approval)

## Context
UniBridge targets a single-university pilot while retaining a multi-university schema, and requires documented decisions for hosting, pilot load assumptions, retention, and database/object-storage backup recovery targets (RPO/RTO).

## Decision
1. **Hosting architecture (reversible default):**
   - **Backend API & BullMQ workers:** Containerized NestJS Node.js 24 services deployed to a managed container platform alongside managed PostgreSQL (`pgvector` enabled), managed Redis, and S3-compatible private object storage.
   - **Web frontend:** Next.js deployment targeting Node.js container or compatible Next.js host (Vercel or container runtime) communicating with `/api/v1`.
   - **Mobile distribution:** Expo Application Services (EAS) profiles (`development`, `preview`, `production`) for Android and iOS; signed store submission remains a separate owner-authorized gate.
2. **Proposed pilot load baseline:** Initial pilot assumes 1 university, up to ~500 registered students/mentors and ~50 concurrent active users; ordinary API read endpoints target `p95 < 500 ms` under this agreed baseline (excluding asynchronous AI generation and document processing).
3. **Backup & recovery targets (proposed pending sign-off):** Automated daily PostgreSQL snapshots + WAL archiving targeting RPO <= 24h (or <= 1h with PITR) and RTO <= 4h, plus versioned S3 bucket lifecycle policies.
4. **Retention & deletion:** Private resources, AI tutor conversations, and expired tokens follow explicit soft-delete/revocation then scheduled purge windows; audit logs are retained append-oriented with PII/secret redaction.

## Consequences
- Provides concrete engineering targets for database indexing, pagination, backup scripts, and restore drills in later hardening phases.
- Production provisioning, paid cloud accounts, and final institutional RPO/RTO/retention sign-off require explicit owner authorization.
