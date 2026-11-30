---
name: query-optimization
description: Find and fix slow queries with EXPLAIN ANALYZE, indexes, and query rewrites.
tags: [database, performance]
---

# Query Optimization

## When to use

- Slow endpoints, high DB CPU

## Procedure

1. Find top queries (pg_stat_statements, slow log)
2. EXPLAIN ANALYZE
3. Add or adjust indexes
4. Rewrite to avoid N+1 and SELECT *
5. Re-measure

## Checklist

- [ ] Before/after timings recorded

## Anti-patterns

- Adding indexes blindly
