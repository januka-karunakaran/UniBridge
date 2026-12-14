# ADR-0005: Restricted Link Access and Mentor Verification Policy

## Status
Accepted (Development Default)

## Context
Two high-risk trust boundaries in UniBridge are (1) `link_restricted` lecture resource sharing and revocation, and (2) peer mentor discovery, privacy, and session safety.

## Decision
1. **Restricted resource links:**
   - Generate cryptographically random opaque share tokens stored hashed in PostgreSQL with creator, optional expiry timestamp, and revocation timestamp.
   - Every metadata read, download URL issuance, and AI RAG retrieval check revalidates current resource visibility, takedown status, and link revocation/expiry.
   - Short-lived S3 presigned download URLs expire within a bounded window (default 120 seconds); revocation immediately blocks new link issuance and AI retrieval, while any already-issued presigned URL remains valid at most until its short expiry (explicitly documented).
2. **Mentor verification & privacy:**
   - New mentor profiles default to `pending` / `unverified` verification status; discovery endpoints can filter by verified status and never expose email addresses, phone numbers, or personal contacts unless explicitly shared in participant chat.
   - Moderators and administrators review mentor profiles and reports with full audit logging.
   - Session recording is disabled by default and requires explicit participant consent flags if external meeting links are used.

## Consequences
- Limits blast radius of leaked links and prevents unauthenticated or revoked access in both download and RAG paths.
- Establishes clear server-side trust invariants for mentorship and moderation modules.
