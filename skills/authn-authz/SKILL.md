---
name: authn-authz
description: "Authentication and authorisation: sessions vs JWT, OAuth/OIDC, RBAC/ABAC and ownership checks."
tags: [backend, security]
---

# Authn Authz

## When to use

- Login flows, protected resources, multi-tenant apps

## Procedure

1. Use a proven provider or library
2. Short-lived tokens with refresh rotation
3. Check ownership on every resource access
4. Centralise policy
5. Test negative cases

## Checklist

- [ ] IDOR tests exist
- [ ] Tokens revocable

## Anti-patterns

- Rolling your own crypto
- Trusting role claims from the client
