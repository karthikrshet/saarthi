---
name: contract-testing
description: Consumer-driven contract tests (Pact or schema tests) between services and API clients.
tags: [testing, api]
---

# Contract Testing

## When to use

- Microservices, public APIs, mobile clients

## Procedure

1. Consumers define expected interactions
2. Provider verifies in CI
3. Version contracts
4. Fail builds on breaking changes

## Checklist

- [ ] Contracts versioned
- [ ] Provider verification in CI

## Anti-patterns

- Relying only on e2e tests across services
