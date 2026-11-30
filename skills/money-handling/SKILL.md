---
name: money-handling
description: "Represent and compute money correctly: integer minor units, currency codes, rounding rules, taxes and display formatting."
tags: [payments]
---

# Money Handling

## When to use

- Any monetary amount

## Procedure

1. Store amounts as integers in minor units with currency
2. Use decimal libraries for division/percentages
3. Define rounding (banker's vs half-up) per rule
4. Allocate remainders deterministically
5. Format with Intl.NumberFormat("en-IN", {style:"currency", currency:"INR"})

## Checklist

- [ ] No floats anywhere
- [ ] Rounding documented

## Anti-patterns

- 0.1 + 0.2 bugs
- Storing formatted strings
