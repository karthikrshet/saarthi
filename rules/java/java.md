---
name: java
description: Java/Kotlin standards
globs: "**/*.{java,kt,kts}"
---

# Java / Kotlin

- Constructor injection; no field injection.
- `@Transactional` at the service layer; avoid lazy-loading surprises in controllers.
- Use `Optional` for return values only; never for fields or parameters.
- Bean Validation on DTOs; consistent error responses.
- Kotlin: no `!!` in production code; structured concurrency for coroutines.
