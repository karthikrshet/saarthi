---
name: typescript-patterns
description: "Type-safe TypeScript: strict mode, discriminated unions, branded types, runtime validation and module boundaries."
tags: [typescript]
---

# Typescript Patterns

## When to use

- TypeScript code

## Procedure

1. Enable strict and noUncheckedIndexedAccess
2. Model states as discriminated unions
3. Validate external data at runtime
4. Avoid any; use unknown and narrow
5. Keep modules small with explicit exports

## Example

```ts
type PaymentState =
  | { status: 'created'; orderId: string }
  | { status: 'captured'; orderId: string; paymentId: string; amountPaise: number }
  | { status: 'failed'; orderId: string; reason: string };
```

## Checklist

- [ ] tsc --noEmit clean

## Anti-patterns

- as any casts
- Optional fields for mutually exclusive states
