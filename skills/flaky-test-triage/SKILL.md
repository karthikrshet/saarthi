---
name: flaky-test-triage
description: "Diagnose and fix flaky tests: timing, ordering, shared state, network and randomness."
tags: [testing, quality]
---

# Flaky Test Triage

## When to use

- Intermittent CI failures

## Procedure

1. Re-run the test many times to measure flake rate
2. Check ordering dependence (run alone and shuffled)
3. Look for time, randomness and shared state
4. Fix the cause; quarantine with an issue only as a last resort

## Checklist

- [ ] Flake rate measured before and after

## Anti-patterns

- Adding retries to hide flakiness
