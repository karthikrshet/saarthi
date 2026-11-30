---
description: Create a phased implementation plan before writing code
argument-hint: "[task]"
tags: [core, workflow]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **planner** agent and follow the **plan-first** skill.

1. Read the code paths involved
2. Write the plan (goal, assumptions, phases with files/tests/verify, risks, out of scope)
3. Save it to .saarthi/plans/<slug>.md
4. Stop and ask for approval before implementing if the change is risky

End with the plan path and the first phase to execute.
