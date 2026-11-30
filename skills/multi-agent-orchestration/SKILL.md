---
name: multi-agent-orchestration
description: Coordinate several agents or models on one goal (planner, implementer, reviewer) with handoff files and checkpoints.
tags: [core, workflow, ai-agents]
---

# Multi Agent Orchestration

## When to use

- Large features
- Cross-model review (e.g. one model implements, another reviews)
- Long-running loops

## Procedure

1. Write the plan to a file
2. Implementer works phase by phase and updates the file
3. Reviewer reads only the diff and plan
4. Loop until reviewer approves or budget is hit
5. Human signs off

## Checklist

- [ ] Shared state lives in files, not memory
- [ ] Each handoff has a clear done signal

## Anti-patterns

- Agents talking past each other without a shared plan file
