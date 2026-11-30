---
name: nestjs-patterns
description: "NestJS best practices: modules, providers, DTO validation, guards, interceptors, exception filters, config and testing."
tags: [nestjs, typescript, backend]
---

# Nestjs Patterns

## When to use

- NestJS services

## Procedure

1. One feature module per bounded context
2. Global ValidationPipe with whitelist and transform
3. Guards for auth, interceptors for cross-cutting concerns
4. ConfigModule with schema validation
5. Unit test providers with Test.createTestingModule; e2e with supertest

## Example

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
```

## Checklist

- [ ] No circular module imports
- [ ] All DTOs validated

## Anti-patterns

- Injecting repositories directly into controllers;forwardRef everywhere
