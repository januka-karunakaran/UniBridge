# Local Infrastructure Services

UniBridge uses Docker Compose to run isolated development and disposable integration-test backing services on loopback (`127.0.0.1`) ports only.

## Services
- **PostgreSQL 16 + `pgvector`** (`pgvector/pgvector:pg16`): initialized with `vector` and `pgcrypto` extensions via [01-extensions.sql](../../infrastructure/postgres/init/01-extensions.sql).
- **Redis 7.4** (`redis:7.4-alpine`): backing store for BullMQ queues, rate limits, and ephemeral cache.
- **MinIO (S3-compatible private object storage)**: initialized with `mc anonymous set none` so buckets are strictly private by default.

## Development Stack
Copy `infrastructure/.env.example` to `infrastructure/.env` if custom overrides are needed, then start:

```bash
docker compose -f infrastructure/docker-compose.yml --env-file infrastructure/.env.example up -d
```

Default loopback endpoints:
- PostgreSQL: `postgresql://unibridge:unibridge_dev_password@127.0.0.1:5432/unibridge_dev`
- Redis: `redis://127.0.0.1:6379`
- S3 / MinIO API: `http://127.0.0.1:9000` (bucket `unibridge-dev`, console `http://127.0.0.1:9001`)

## Isolated Disposable Test Stack
Test services use `tmpfs` storage and separate host ports (`5433`, `6380`, `9002`, `9003`) so integration tests never touch development data:

```bash
docker compose -f infrastructure/docker-compose.test.yml --env-file infrastructure/.env.example up -d
```

Tear down ephemeral test state after runs:

```bash
docker compose -f infrastructure/docker-compose.test.yml --env-file infrastructure/.env.example down -v
```
