# ADR-0002: Authentication Transport and Session Lifecycle

## Status
Accepted (Development Default)

## Context
UniBridge serves both browser clients (`apps/web`) and native mobile clients (`apps/mobile`) against one NestJS API (`apps/api`). Requirements mandate email verification before collaboration features, password hashing with a modern algorithm, short-lived access tokens, rotating refresh tokens with reuse detection, account suspension, and immediate session revocation.

## Decision
1. **Password hashing:** Use Argon2id (with `scrypt` fallback only if native bindings are unavailable on a target platform, documented explicitly).
2. **Session & refresh tokens:** Store hashed refresh tokens bound to a `Session` family record in PostgreSQL. Refresh rotation is atomic; reuse of a previously rotated refresh token revokes the entire session family.
3. **Web transport:** Do not store access or refresh tokens in `localStorage`. Use `HttpOnly`, `Secure` (in HTTPS environments), `SameSite=Lax` cookies (via Next.js BFF route handlers or API cookie endpoints) paired with CSRF protection on state-changing requests.
4. **Mobile transport:** Store refresh tokens exclusively in OS-backed `expo-secure-store` (Keychain/Keystore), keep short-lived access tokens in memory, and never store tokens in `AsyncStorage` or public Expo env variables.
5. **Suspension & revocation:** Check session and user status during refresh and sensitive authorization guards so suspended accounts cannot renew sessions or retain collaboration access.

## Consequences
- Browser XSS risks cannot exfiltrate refresh tokens from `localStorage`.
- Native mobile and web clients share one backend token rotation and revocation authority.
- Cookie domain/CORS configuration between `apps/web` and `apps/api` must be explicitly verified in integration and browser E2E tests.
