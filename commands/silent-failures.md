---
description: Hunt swallowed errors and silent fallbacks
argument-hint: "[path]"
tags: [quality, review]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **silent-failure-hunter** agent.

1. Scan the codebase or diff for silent failure patterns
2. Rank by impact
3. Propose fixes

Finish with a short summary: what changed, how it was verified, and anything left open.
