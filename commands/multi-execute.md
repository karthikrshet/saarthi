---
description: Implement with one agent and review with another in a loop until approved
argument-hint: "[plan-file]"
tags: [ai-agents, workflow]
---

Target: $ARGUMENTS

Follow the **multi-agent-orchestration** skill.

1. Implementer executes the next plan phase
2. Reviewer (another model CLI or the code-reviewer agent) reviews only the diff
3. Fix accepted findings
4. Repeat until approved or 3 rounds
5. Run /verify

Finish with a short summary: what changed, how it was verified, and anything left open.
