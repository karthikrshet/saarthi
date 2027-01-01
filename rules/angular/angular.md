---
name: angular
description: Angular standards
globs: "**/*.{ts,html}"
---

# Angular

- Standalone components, `OnPush` change detection, signals for local state.
- No nested `subscribe`; prefer `async` pipe or `takeUntilDestroyed`.
- Strongly typed reactive forms.
- Lazy-load feature routes.
