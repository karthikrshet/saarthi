---
name: cross-model-review
description: Get a second opinion from another model or agent CLI (Codex, Gemini CLI, Claude) on plans and diffs, then reconcile disagreements.
tags: [ai-agents, review]
---

# Cross Model Review

## When to use

- High-stakes changes, architecture plans, security-sensitive diffs

## Procedure

1. Write the plan or diff to a file
2. Ask a second CLI non-interactively (codex exec, gemini -p, claude -p) for a review
3. Collect findings
4. Reconcile: accept, reject with reason, or investigate
5. Record decisions

## Checklist

- [ ] Both reviews saved
- [ ] Disagreements resolved explicitly

## Anti-patterns

- Blindly applying every suggestion from the second model
