---
name: nestjs
description: NestJS conventions
globs: "**/*.ts"
---

# NestJS

- One feature module per bounded context; no circular imports (avoid `forwardRef`).
- Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- DTOs with class-validator for every input; never accept raw entities from requests.
- Guards for authN/authZ, interceptors for logging/transform, filters for errors.
- Config via `@nestjs/config` with schema validation.
- Unit tests with `Test.createTestingModule`; e2e with supertest.
