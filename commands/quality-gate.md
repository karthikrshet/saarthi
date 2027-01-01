---
description: Run every quality check for the project and report a pass/fail gate
argument-hint: 
tags: [core, quality]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **verifier** agent and follow the **verification-loop** skill.

1. Detect the stack and its commands (package.json scripts, Makefile, pyproject, go.mod, Cargo.toml)
2. Run format check, lint, type check, tests with coverage and build
3. Run `saarthi scan --fail-on high`
4. Report a table: check, command, result, duration
5. Fail the gate on any error; list the fastest fixes first

Finish with a short summary: what changed, how it was verified, and anything left open.
