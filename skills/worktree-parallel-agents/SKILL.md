---
name: worktree-parallel-agents
description: "Run several agents in parallel safely with git worktrees: one branch and directory per agent, then review and merge."
tags: [workflow, git]
---

# Worktree Parallel Agents

## When to use

- Parallel independent tasks
- Trying alternative implementations

## Procedure

1. Create a worktree per task (git worktree add ../repo-task -b task)
2. Start one agent per worktree with its own brief
3. Keep tasks independent (different files)
4. Review each branch with /code-review
5. Merge or discard; remove worktrees

## Checklist

- [ ] No two agents on the same files
- [ ] Worktrees cleaned up

## Anti-patterns

- Parallel agents in one working tree
