---
name: graphql-design
description: GraphQL schema design, resolvers, N+1 prevention with DataLoader, auth and complexity limits.
tags: [api, backend]
---

# Graphql Design

## When to use

- GraphQL APIs

## Procedure

1. Design schema around client use cases
2. Use connections for pagination
3. Batch with DataLoader
4. Enforce auth in resolvers
5. Limit depth and complexity

## Checklist

- [ ] No N+1 resolvers
- [ ] Errors typed

## Anti-patterns

- Exposing database tables directly
