---
name: csharp-testing
description: "Write and fix tests in C#/.NET: xUnit with FluentAssertions, mocking at boundaries, async tests and CI settings."
tags: [csharp, testing]
---

# Csharp Testing

## When to use

- Writing or reviewing C#/.NET tests
- Setting up a test suite
- Fixing slow or flaky tests

## Procedure

1. xUnit with FluentAssertions
2. Theory/InlineData for cases
3. WebApplicationFactory for API integration tests
4. Testcontainers for databases
5. Run with coverlet coverage

## Checklist

- [ ] Async tests awaited
- [ ] No shared static state

## Anti-patterns

- Testing private methods via reflection
