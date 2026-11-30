---
name: e2e-testing
description: "End-to-end tests with Playwright for critical journeys: stable selectors, data seeding, traces and flake control."
tags: [testing, frontend]
---

# E2E Testing

## When to use

- Checkout, auth, onboarding and other critical journeys

## Procedure

1. Pick a handful of journeys that matter
2. Use getByRole/getByLabel selectors
3. Seed data via API
4. Wait on state, not time
5. Record traces on failure

## Checklist

- [ ] Runs headless in CI
- [ ] No fixed sleeps

## Anti-patterns

- Testing every edge case end to end
- CSS-class selectors
