---
name: queue-and-jobs
description: "Background jobs and message queues: idempotent consumers, retries, dead-letter queues and ordering."
tags: [backend]
---

# Queue And Jobs

## When to use

- Async work, webhooks, emails, long tasks

## Procedure

1. Make every handler idempotent (dedupe by message ID)
2. Retry with exponential backoff
3. Send poison messages to a DLQ
4. Set visibility timeouts longer than processing
5. Monitor lag

## Checklist

- [ ] DLQ alerting
- [ ] Handlers idempotent

## Anti-patterns

- Assuming exactly-once delivery
