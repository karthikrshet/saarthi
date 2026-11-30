---
name: testing
description: Testing standards
---

# Testing

- New behaviour and bug fixes come with tests; bug fixes start with a failing test.
- Test behaviour through public interfaces, not private internals.
- Unit tests are fast and deterministic: no real network, clock or randomness.
- Never leave `.only`, `skip` or `xit` behind.
- Run the relevant suite before saying a task is done.
