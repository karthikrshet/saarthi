---
name: rust-testing
description: "Write and fix tests in Rust: unit tests in #[cfg(test)] modules, integration tests in tests/, mocking at boundaries, async tests and CI settings."
tags: [rust, testing]
---

# Rust Testing

## When to use

- Writing or reviewing Rust tests
- Setting up a test suite
- Fixing slow or flaky tests

## Procedure

1. Unit tests in #[cfg(test)] modules, integration tests in tests/
2. Use proptest for invariants
3. Test async code with #[tokio::test]
4. Use insta for snapshot tests of complex output
5. Run cargo test and cargo nextest in CI

## Checklist

- [ ] Doc tests compile
- [ ] No unwrap in test helpers that hides context

## Anti-patterns

- Over-mocking traits
- Ignoring flaky tests with #[ignore] forever
