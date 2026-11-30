---
name: go-service-patterns
description: "Go service structure: package layout, context propagation, error wrapping, graceful shutdown and table-driven tests."
tags: [golang, backend]
---

# Go Service Patterns

## When to use

- Go services

## Procedure

1. Keep main thin; wire dependencies explicitly
2. Pass context.Context first
3. Wrap errors with %w
4. Graceful shutdown with signal.NotifyContext
5. Table-driven tests with t.Run

## Checklist

- [ ] go vet and race detector clean

## Anti-patterns

- Global state
- Ignoring errors
