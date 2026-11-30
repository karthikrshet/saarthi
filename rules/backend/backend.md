---
name: backend
description: Backend standards
---

# Backend

- Thin handlers → services (business rules) → repositories (persistence).
- One error format for the API (problem+json); never leak stack traces.
- Idempotency keys for retried writes; consumers dedupe by message ID.
- Timeouts on every outbound call; retries only for idempotent operations, with backoff and jitter.
- Structured logs with request IDs; no PII or secrets in logs.
- Migrations are backward compatible (expand → backfill → contract).
