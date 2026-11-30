---
description: Run a long measurable loop (e.g. fix all lint errors) with checkpoints
argument-hint: "[goal] [metric-command]"
tags: [core, workflow]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **loop-operator** agent.

1. Define the metric and command
2. Baseline
3. Work in batches with re-measure and checkpoint
4. Stop on target, budget or no progress

Finish with a short summary: what changed, how it was verified, and anything left open.
