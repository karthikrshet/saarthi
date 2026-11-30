---
name: cpp-testing
description: "Write and fix tests in C++: googleTest or Catch2 with CTest, mocking at boundaries, async tests and CI settings."
tags: [cpp, testing]
---

# Cpp Testing

## When to use

- Writing or reviewing C++ tests
- Setting up a test suite
- Fixing slow or flaky tests

## Procedure

1. GoogleTest or Catch2 with CTest
2. Fixtures for setup
3. Run tests under AddressSanitizer and UndefinedBehaviorSanitizer
4. Fuzz parsers with libFuzzer

## Checklist

- [ ] Sanitizer builds in CI
- [ ] Death tests for invariants

## Anti-patterns

- Tests that depend on uninitialised memory or timing
