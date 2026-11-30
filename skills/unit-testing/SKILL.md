---
name: unit-testing
description: Write fast, isolated, behaviour-focused unit tests with clear arrange/act/assert structure.
tags: [testing]
---

# Unit Testing

## When to use

- Pure logic, domain rules, utilities

## Procedure

1. Name tests by behaviour
2. Arrange minimal data with builders
3. Act once
4. Assert on outputs and observable effects
5. Cover edge cases and errors

## Checklist

- [ ] Tests run in milliseconds
- [ ] No shared mutable state

## Anti-patterns

- Testing private methods
- Snapshot tests for logic
