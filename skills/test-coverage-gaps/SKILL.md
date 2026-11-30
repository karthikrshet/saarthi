---
name: test-coverage-gaps
description: "Find and close meaningful test gaps: changed lines, risky branches and untested error paths, not vanity percentages."
tags: [testing, quality]
---

# Test Coverage Gaps

## When to use

- Before a release
- After a bug escaped to production

## Procedure

1. Generate coverage for the changed area
2. List uncovered branches by risk
3. Write tests for high-risk gaps
4. Re-run coverage

## Checklist

- [ ] Error paths tested
- [ ] Critical modules above agreed threshold

## Anti-patterns

- Chasing 100% with trivial tests
