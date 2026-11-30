---
description: Review the current diff from a fresh context
argument-hint: "[base-branch|files]"
tags: [core, review]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **code-reviewer** agent and follow the **code-review-checklist** skill.

1. Collect the diff against the base branch (default origin/main)
2. Review correctness, security, performance, tests
3. Rank findings by severity with fixes
4. Give a verdict

Do not edit code; list findings only.
