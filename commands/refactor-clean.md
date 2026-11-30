---
description: Remove dead code and duplication safely
argument-hint: "[task]"
tags: [core, quality]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **refactor-cleaner** agent and follow the **refactoring-safely** skill.

1. Find unused code with tools and grep
2. Remove in batches with tests after each
3. Consolidate duplicates
4. Report removals

Finish with a short summary: what changed, how it was verified, and anything left open.
