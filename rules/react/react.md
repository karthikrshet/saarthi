---
name: react
description: React standards
globs: "**/*.{tsx,jsx}"
---

# React

- Function components and hooks only; follow the rules of hooks.
- Derive values during render; reach for `useEffect` only to sync with external systems.
- Stable `key`s from data, never array indexes for dynamic lists.
- Every async view handles loading, empty and error states.
- Test with Testing Library by role and label.
