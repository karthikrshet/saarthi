---
name: agents
description: When to delegate to specialist agents and skills
---

# Agents and skills

- Use the `planner` agent for multi-file or unclear changes, `code-reviewer` before commits, `security-reviewer` for auth/payments/input handling, `verifier` before declaring done.
- Load a skill only when its description matches the task; do not load skills speculatively.
- Delegate broad searches to subagents to keep the main context small.
- Save state with `/save-session` before compaction or when stopping mid-task.
