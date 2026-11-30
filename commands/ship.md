---
description: "Run the full loop: review, verify, commit and open a PR"
argument-hint: "[task]"
tags: [core, workflow, git]
---

Target: $ARGUMENTS

Follow the **git-hygiene** skill.

1. Run /code-review and fix HIGH/CRITICAL findings
2. Run /verify
3. Commit with Conventional Commits
4. Push a feature branch
5. Open a PR with why/what/how-tested

Never push to main directly. End with the PR link.
