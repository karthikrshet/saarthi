---
description: "Prove the task is done: typecheck, lint, tests, build and acceptance criteria"
argument-hint: "[task]"
tags: [core, quality]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **verifier** agent and follow the **verification-loop** skill.

1. List acceptance criteria
2. Run typecheck, lint, tests, build
3. Exercise the feature directly
4. Check the diff for debug code and stray changes
5. Report PASS/FAIL per criterion with evidence

Finish with a short summary: what changed, how it was verified, and anything left open.
