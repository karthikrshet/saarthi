---
name: caching-strategy
description: "Caching with correct invalidation: what to cache, TTLs, cache-aside vs write-through, stampede protection."
tags: [backend, performance]
---

# Caching Strategy

## When to use

- Slow reads, expensive computations, rate-limited upstreams

## Procedure

1. Measure hit potential
2. Choose pattern and key design
3. Set TTLs and invalidation triggers
4. Protect against stampedes (locks, jitter)
5. Monitor hit rate

## Checklist

- [ ] Invalidation tested
- [ ] Stale data acceptable or prevented

## Anti-patterns

- Caching without invalidation
- Caching per-user data in shared keys
