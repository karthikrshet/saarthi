---
description: Refresh the code map in .saarthi/memory/codemap.md after structural changes
argument-hint: 
tags: [core, context]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **codebase-explorer** agent.

1. Diff the structure since the code map was written
2. Update entry points, modules, data flow and conventions
3. Keep it under ~80 lines

Finish with a short summary: what changed, how it was verified, and anything left open.
