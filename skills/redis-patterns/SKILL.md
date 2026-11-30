---
name: redis-patterns
description: "Redis patterns: caching, rate limits, locks, streams and key design with TTLs."
tags: [database, backend]
---

# Redis Patterns

## When to use

- Caching, counters, queues, locks

## Procedure

1. Namespace keys
2. Always set TTLs where appropriate
3. Use Lua or MULTI for atomicity
4. Use Redlock carefully
5. Monitor memory and evictions

## Checklist

- [ ] Eviction policy chosen

## Anti-patterns

- Using Redis as the only copy of important data
