---
name: dart
description: Dart/Flutter standards
globs: "**/*.dart"
---

# Dart / Flutter

- `dart analyze` clean with strict analysis options; `dart format` applied.
- `const` constructors wherever possible.
- Check `mounted` before using `BuildContext` after `await`.
- Business logic outside widgets (Riverpod/Bloc).
