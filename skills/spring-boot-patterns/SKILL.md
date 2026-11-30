---
name: spring-boot-patterns
description: "Spring Boot best practices: configuration, transactions, validation, testing slices and observability."
tags: [java, backend]
---

# Spring Boot Patterns

## When to use

- Spring services

## Procedure

1. Constructor injection
2. @Transactional at service layer
3. Bean validation
4. Test slices (@WebMvcTest, @DataJpaTest)
5. Actuator + Micrometer

## Checklist

- [ ] Open-session-in-view disabled

## Anti-patterns

- Field injection
- Lazy loading surprises in controllers
