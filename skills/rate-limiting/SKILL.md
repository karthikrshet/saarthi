---
name: rate-limiting
description: "Rate limiting and abuse prevention: token bucket/sliding window, per-user and per-IP keys, and headers."
tags: [backend, security, api]
---

# Rate Limiting

## When to use

- Public endpoints, login, OTP, expensive operations

## Procedure

1. Pick limits per endpoint class
2. Implement with Redis or gateway
3. Return 429 with Retry-After
4. Log and alert on abuse

## Checklist

- [ ] Login and OTP limited

## Anti-patterns

- Limiting only by IP behind a proxy without trusting the right header
