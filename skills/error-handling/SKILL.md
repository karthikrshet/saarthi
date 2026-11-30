---
name: error-handling
description: "Consistent error handling: typed errors, propagation rules, user-facing messages, logging and retries."
tags: [core, quality, backend]
---

# Error Handling

## When to use

- Designing a module or API
- Reviewing try/catch-heavy code

## Procedure

1. Define domain error types
2. Handle errors where you can act; otherwise propagate with context
3. Map errors to user-facing responses at the boundary
4. Log once with correlation ID
5. Retry only idempotent operations with backoff and jitter

## Checklist

- [ ] No swallowed errors
- [ ] No stack traces to end users
- [ ] Retries bounded

## Anti-patterns

- catch (e) {}
- Logging the same error at every layer
- Retrying non-idempotent writes
