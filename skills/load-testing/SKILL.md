---
name: load-testing
description: Load and stress tests with k6/Locust/Artillery to find capacity limits and regressions.
tags: [testing, performance]
---

# Load Testing

## When to use

- Before launches
- After performance work

## Procedure

1. Define scenarios and target RPS/latency
2. Run against a production-like environment
3. Ramp gradually
4. Watch saturation metrics
5. Record results and bottlenecks

## Checklist

- [ ] SLOs defined
- [ ] Results stored for comparison

## Anti-patterns

- Load testing production without approval
