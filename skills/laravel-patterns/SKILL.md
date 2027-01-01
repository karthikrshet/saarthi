---
name: laravel-patterns
description: "Laravel patterns: form requests, policies, Eloquent performance, queues, events and testing with Pest."
tags: [php, backend]
---

# Laravel Patterns

## When to use

- Laravel apps

## Procedure

1. Validate with Form Requests
2. Authorise with Policies
3. Eager-load relations and paginate
4. Use queued jobs for slow work, idempotent
5. Test with Pest and RefreshDatabase

## Checklist

- [ ] No N+1 (preventLazyLoading in dev)
- [ ] Mass assignment guarded

## Anti-patterns

- Fat controllers
- Raw queries with string concatenation
