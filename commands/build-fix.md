---
description: Fix a failing build, typecheck or compile with minimal changes
argument-hint: "[command]"
tags: [core, quality]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **build-error-resolver** agent.

1. Run the build and capture errors
2. Fix root causes in order
3. Re-run until green
4. Summarise each fix

Finish with a short summary: what changed, how it was verified, and anything left open.
