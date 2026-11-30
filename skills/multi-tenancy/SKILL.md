---
name: multi-tenancy
description: "Multi-tenant SaaS design: tenant isolation (row-level, schema, database), scoping queries and per-tenant limits."
tags: [backend, database, architecture]
---

# Multi Tenancy

## When to use

- B2B SaaS

## Procedure

1. Choose isolation model by compliance and scale
2. Enforce tenant scope in one place (RLS or repository layer)
3. Include tenant in cache keys and logs
4. Test cross-tenant access

## Checklist

- [ ] Cross-tenant tests
- [ ] Tenant ID in every query

## Anti-patterns

- Relying on developers to remember WHERE tenant_id = ?
