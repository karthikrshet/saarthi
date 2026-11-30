---
name: coding-style
description: Universal coding standards
---

# Coding style

- Match the existing conventions of the file and project before your own preferences.
- Clear names over comments; comments explain *why*, not *what*.
- Small functions with one responsibility; early returns over deep nesting.
- No dead code, commented-out code, or debug output in commits.
- Handle errors deliberately: handle where you can act, otherwise propagate with context.
- Keep public APIs backward compatible unless the task says otherwise.
