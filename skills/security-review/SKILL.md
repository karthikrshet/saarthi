---
name: security-review
description: Security review of a change or codebase using OWASP categories, with exploit scenarios and fixes.
tags: [core, security]
---

# Security Review

## When to use

- Auth, payments, uploads, admin features, public APIs

## Procedure

1. Map entry points and trust boundaries
2. Trace untrusted input to sinks
3. Check authn/authz on every route
4. Check secrets, crypto and dependencies
5. Write findings with exploit path and fix
6. Add tests for fixed issues

## Checklist

- [ ] IDOR checked
- [ ] Rate limits present
- [ ] Dependencies audited

## Anti-patterns

- Relying on obscurity
- Client-side-only authorisation
