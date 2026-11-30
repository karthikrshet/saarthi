# The Saarthi workflow guide

Saarthi encodes one loop: **plan → test → implement → review → verify → remember → improve**.
This guide explains each stage, the components behind it and when to skip it.

## Plan
*Agents:* `planner`, `architect` · *Skills:* `plan-first`, `adr-writing`, `research-first` · *Commands:* `/plan`, `/multi-plan`, `/architect`, `/research`

Plan whenever a change touches more than one file, the request is ambiguous, or the change is expensive to undo.
A good plan names files, tests and a verify command per phase. Skip planning for one-line fixes.

## Test
*Agents:* `tdd-guide`, `e2e-runner` · *Skills:* `tdd-workflow`, `unit-testing`, `integration-testing`, `e2e-testing` · *Commands:* `/tdd`, `/e2e`, `/test-coverage`

Write the failing test first. For bug fixes the failing test *is* the reproduction.

## Implement
*Commands:* `/implement`, `/loop`, `/orchestrate` · *Hooks:* `guard-bash`, `secret-guard`, `protect-files`, `format-on-edit`, `debug-leftovers`

Work one phase at a time. Hooks keep the agent away from destructive commands, secrets and protected files while it works.

## Review
*Agents:* `code-reviewer`, `security-reviewer`, language reviewers, `cross-model-reviewer` · *Commands:* `/code-review`, `/security-scan`, `/multi-review`

Review from a fresh context — a subagent or a different model — so the reviewer does not share the author's blind spots.

## Verify
*Agent:* `verifier` · *Skill:* `verification-loop` · *Command:* `/verify` · *Hook:* `typecheck-nudge`

Evidence per acceptance criterion: commands run and their output. The stop hook nudges the agent if source files changed but nothing was checked.

## Remember
*Hooks:* `session-end`, `session-start`, `pre-compact` · *Commands:* `/save-session`, `/resume-session`

Summaries survive compaction and new sessions.

## Improve
*Hook:* `learn-instincts` · *Commands:* `/learn`, `/instincts`, `/harness-audit` · *CLI:* `saarthi memory promote`, `saarthi budget`

Repeated corrections become instincts; strong instincts become project skills; `harness-audit` trims what no longer pays for itself.
