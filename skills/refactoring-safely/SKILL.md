---
name: refactoring-safely
description: "Refactor without changing behaviour: characterisation tests, small steps, and mechanical transformations."
tags: [core, quality]
---

# Refactoring Safely

## When to use

- Code is hard to change
- Before adding a feature to messy code

## Procedure

1. Add characterisation tests around current behaviour
2. Make one mechanical change at a time (rename, extract, inline, move)
3. Run tests after each
4. Commit often
5. Stop when the next feature becomes easy

## Checklist

- [ ] Behaviour unchanged (tests green throughout)
- [ ] No feature changes mixed in

## Anti-patterns

- Big-bang rewrites
- Refactoring without tests
