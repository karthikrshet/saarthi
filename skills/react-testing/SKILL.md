---
name: react-testing
description: "Write and fix tests in React: use Testing Library and query by role/label, mocking at boundaries, async tests and CI settings."
tags: [frontend, testing]
---

# React Testing

## When to use

- Writing or reviewing React tests
- Setting up a test suite
- Fixing slow or flaky tests

## Procedure

1. Use Testing Library and query by role/label
2. Test behaviour through user events (user-event)
3. Mock network with MSW
4. Avoid testing implementation details (state, internals)
5. Add a few Playwright journeys for critical flows

## Checklist

- [ ] Accessible queries used
- [ ] Async UI awaited with findBy

## Anti-patterns

- Snapshot tests as the main strategy
- Querying by class names
