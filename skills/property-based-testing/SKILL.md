---
name: property-based-testing
description: Property-based tests (fast-check, Hypothesis, proptest) for parsers, serialisers, money math and invariants.
tags: [testing]
---

# Property Based Testing

## When to use

- Encoders/decoders, calculations, state machines

## Procedure

1. Identify invariants (round-trip, idempotence, conservation)
2. Write generators for inputs
3. Run many cases
4. Shrink and fix failures
5. Keep failing seeds as regression tests

## Checklist

- [ ] Invariants documented
- [ ] Seeds recorded

## Anti-patterns

- Properties that restate the implementation
