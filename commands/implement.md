---
description: Execute the current plan phase by phase with verification after each
argument-hint: "[task]"
tags: [core, workflow]
---

Target: $ARGUMENTS

Follow the **plan-first** skill.

1. Load the latest plan from .saarthi/plans
2. Execute the next phase only
3. Run the phase verify command
4. Update the plan with status
5. Stop at the end of the phase and report

Finish with a short summary: what changed, how it was verified, and anything left open.
