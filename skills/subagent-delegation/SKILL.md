---
name: subagent-delegation
description: "Delegate to specialist subagents effectively: when to fan out, how to brief them, and how to verify their results."
tags: [core, workflow]
---

# Subagent Delegation

## When to use

- Broad codebase searches
- Independent tasks that can run in parallel
- Reviews that need a fresh context

## Procedure

1. Write a self-contained brief: goal, constraints, files, expected output format
2. Give each subagent one job
3. Run independent ones in parallel
4. Verify outputs before using them
5. Summarise results for the user

## Checklist

- [ ] Briefs include acceptance criteria
- [ ] No two agents edit the same file

## Anti-patterns

- Vague briefs like "look into this"
- Trusting subagent claims without checking
