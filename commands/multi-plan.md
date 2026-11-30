---
description: "Cross-model planning: draft a plan, get critiques from other model CLIs, and produce a reconciled plan"
argument-hint: "[goal]"
tags: [ai-agents, workflow]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **planner** agent and follow the **cross-model-review** skill.

1. Draft the plan with the planner agent and save to .saarthi/plans/<slug>.md
2. Ask each available CLI (codex/gemini/claude) to critique it non-interactively
3. Reconcile critiques into a revised plan with a decisions log

Finish with a short summary: what changed, how it was verified, and anything left open.
