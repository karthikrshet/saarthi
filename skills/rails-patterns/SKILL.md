---
name: rails-patterns
description: "Rails patterns: service objects, strong params, authorization, background jobs, N+1 prevention and system tests."
tags: [ruby, backend]
---

# Rails Patterns

## When to use

- Rails apps

## Procedure

1. Keep controllers thin; use service/query objects
2. Authorise with Pundit;includes/preload to prevent N+1 (bullet gem in dev)
3. Sidekiq/ActiveJob jobs idempotent
4. System tests for critical flows

## Checklist

- [ ] Strong params everywhere
- [ ] Migrations reversible

## Anti-patterns

- Callbacks with external side effects
