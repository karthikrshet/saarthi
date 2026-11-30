---
name: swift
description: Swift standards
globs: "**/*.swift"
---

# Swift

- No force unwraps outside tests.
- UI updates on the main actor; use `async`/`await` and actors for shared state.
- Avoid retain cycles with `[weak self]` where closures outlive the owner.
- SwiftLint clean.
