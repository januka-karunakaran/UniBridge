# ADR-0003: Provider-Neutral Storage, OCR, AI, and Email Adapters

## Status
Accepted (Pending Vendor Evaluation)

## Context
UniBridge integrates with external infrastructure for private file storage, OCR on scanned PDFs/images, LLM + embedding generation for multilingual RAG (Tamil, Sinhala, simple English), and transactional/reminder email. Production vendors and API credentials are not yet provisioned, and CI must never depend on paid external APIs or real secrets.

## Decision
1. **Object storage:** Define a private `ObjectStorageAdapter` interface implemented with standard AWS S3 SDK v3 (`S3-compatible`). Local/CI environments use MinIO or an isolated local S3-compatible service; staging/production can target AWS S3, Cloudflare R2, or compatible S3 without code changes.
2. **Malware scanning:** Define a `MalwareScannerAdapter` executed prior to file release or extraction; fail closed if the scanner is unavailable in protected modes, with deterministic synthetic EICAR/safe test doubles in CI.
3. **OCR engine:** Define an `OcrAdapter` interface for image-only PDFs and uploaded images. When no OCR engine is configured, document processing explicitly records an informative processing outcome rather than silently claiming full text extraction.
4. **LLM & embeddings:** Define provider-neutral `LlmProviderAdapter` and `EmbeddingProviderAdapter` interfaces tracking model ID, vector dimension, token usage, and estimated cost. Final vendor selection remains pending empirical evaluation of Tamil/Sinhala technical-term preservation, latency, cost, and data-processing terms. CI uses deterministic test doubles explicitly labeled as non-production.
5. **Email delivery:** Define an `EmailAdapter` interface with redacted delivery logs and an in-memory/captured test sink in local and CI runs.

## Consequences
- All core features can be built and verified end-to-end against real PostgreSQL/pgvector, Redis, and S3-compatible storage without vendor lock-in.
- Live vendor readiness remains explicitly gated on authorized credentials and live smoke tests.
