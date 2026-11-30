---
name: angular-patterns
description: "Modern Angular: standalone components, signals, OnPush change detection, typed forms and lazy routes."
tags: [frontend]
---

# Angular Patterns

## When to use

- Angular apps

## Procedure

1. Prefer standalone components
2. Use signals for local state and computed values
3. OnPush everywhere
4. Unsubscribe with takeUntilDestroyed or async pipe
5. Lazy-load feature routes

## Checklist

- [ ] No nested subscribes
- [ ] Forms strongly typed

## Anti-patterns

- Manual subscriptions without cleanup
