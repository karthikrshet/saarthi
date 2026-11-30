---
name: self-review
description: Review your own diff from a fresh perspective before handing off. Use after finishing an implementation and before /verify or a PR.
tags: [core, review]
---

# Self Review

## When to use

- After implementation
- Before requesting human review

## Procedure

1. Read the full diff top to bottom as if someone else wrote it
2. Check each hunk for correctness, naming and error handling
3. Look for missing tests and docs
4. Remove dead code and debug output
5. Write a PR summary from the diff

## Checklist

- [ ] Diff reads cleanly
- [ ] Errors are handled or deliberately propagated
- [ ] Tests cover new branches

## Anti-patterns

- Reviewing only the files you remember changing
- Leaving commented-out code
