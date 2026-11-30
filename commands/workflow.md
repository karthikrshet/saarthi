---
description: "Run a workflow playbook step by step (feature, bugfix, refactor, release, security-audit, payment-integration…)"
argument-hint: "<workflow> [details]"
tags: [core, workflow]
---

Run the workflow playbook named in: $ARGUMENTS

1. Read `.saarthi/workflows/<name>.md` (or run `saarthi workflow show <name>`). If no name was given, run `saarthi workflow list` and ask which one.
2. Create a task list with one item per step.
3. Execute the steps in order, running the named slash commands. Stop after any step that fails and report why.
4. Tick off each step as it completes, with the evidence (command and result).

Finish with a summary: steps completed, what was verified, and anything left open.
