---
name: serverless-patterns
description: "Serverless functions (Lambda, Vercel, Cloudflare Workers): cold starts, timeouts, connections, idempotency and cost."
tags: [cloud, backend]
---

# Serverless Patterns

## When to use

- Event-driven or bursty workloads

## Procedure

1. Keep handlers small
2. Reuse connections across invocations
3. Use a DB proxy or HTTP-based DB
4. Make handlers idempotent
5. Set timeouts and concurrency limits

## Checklist

- [ ] Cold start measured

## Anti-patterns

- Opening a new DB connection per invocation
