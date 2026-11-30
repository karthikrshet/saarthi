---
name: payments
description: Payments standards
---

# Payments

- Amounts are integers in minor units (paise/cents) with an explicit currency. Never floats.
- Orders are created server-side; client-side success callbacks are never trusted on their own.
- Verify signatures server-side on the raw body with constant-time comparison.
- Webhooks are the source of truth and must be idempotent (dedupe by event ID).
- Payment status changes follow an explicit state machine.
- Gateway keys come from environment variables; live keys never appear in tests or logs.
- Never store raw card data; use gateway tokenisation.
