---
name: mongodb-patterns
description: "MongoDB schema design by access pattern: embedding vs referencing, indexes and transactions."
tags: [database]
---

# Mongodb Patterns

## When to use

- MongoDB apps

## Procedure

1. Model documents around reads
2. Embed bounded one-to-few
3. Reference unbounded relations
4. Create compound indexes matching queries
5. Use schema validation

## Checklist

- [ ] Indexes cover main queries

## Anti-patterns

- Unbounded arrays in documents
