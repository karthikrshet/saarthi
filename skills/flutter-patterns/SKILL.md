---
name: flutter-patterns
description: "Flutter patterns: widget composition, state management (Riverpod/Bloc), navigation, async safety and testing."
tags: [mobile, dart]
---

# Flutter Patterns

## When to use

- Flutter apps

## Procedure

1. Compose small widgets with const constructors
2. Pick one state approach (Riverpod or Bloc) and keep business logic out of widgets
3. Use go_router for navigation
4. Check mounted before using BuildContext after await
5. Widget and golden tests

## Checklist

- [ ] dart analyze clean
- [ ] No logic in build methods

## Anti-patterns

- setState everywhere in large apps
