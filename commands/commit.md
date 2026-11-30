---
description: Create clean Conventional Commits from the working tree
argument-hint: "[task]"
tags: [core, git]
allowed-tools: "Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git log:*)"
---

Target: $ARGUMENTS

Follow the **git-hygiene** skill.

1. Inspect git status and diff
2. Group into logical commits
3. Write messages with why in the body
4. Never commit secrets or generated files

Finish with a short summary: what changed, how it was verified, and anything left open.
