---
name: rust-patterns
description: "Idiomatic Rust: ownership-friendly APIs, error types, iterators, async with tokio, and testing."
tags: [rust]
---

# Rust Patterns

## When to use

- Rust crates and services

## Procedure

1. Borrow in parameters, own in fields;thiserror for libraries, anyhow for binaries
2. Prefer iterators
3. Avoid holding locks across await
4. Doc tests for public APIs

## Checklist

- [ ] clippy clean
- [ ] No unwrap in library code

## Anti-patterns

- Cloning to silence the borrow checker everywhere
