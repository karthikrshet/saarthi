# The longform guide

A deep walk through how Saarthi works and how to get the most from it. New here? Start with [the shortform guide](the-shortform-guide.md).

## Part 1 — The loop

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

## Part 2 — Context engineering

Every turn, a harness sends the model: system prompt + always-on memory (`CLAUDE.md`, rules) + descriptions of every agent, skill and command + MCP tool schemas + the conversation. Only the conversation is your work; the rest is overhead you pay for on every turn.

Saarthi keeps overhead low by design:

- **Rules are short** (each pack is ~10 lines). Anything longer is a skill.
- **Skills are lazy.** Only the one-line description is always loaded; the body loads when the task matches.
- **Profiles scope installs.** `minimal` for small repos, `standard` for most, `full` only when you need breadth.
- **MCP is opt-in.** Each server adds thousands of tokens of tool schemas. `saarthi budget` shows the cost per harness.
- **Subagents isolate noise.** Broad searches and reviews run in their own context and return a summary.

Measure, don't guess: `saarthi budget` before and after a change, `saarthi cost --by model` weekly.

## Part 3 — Memory that compounds

Three layers, all plain files in `.saarthi/memory/`:

1. **Session summaries** (automatic) — what you were doing and where it ended.
2. **Instincts** (automatic + manual) — corrections that gain confidence with repetition.
3. **Project skills** (promoted) — strong instincts graduate into a skill your whole team can commit.

The goal: you never explain the same convention three times. See [docs/guide-memory.md](docs/guide-memory.md).

## Part 4 — Multi-model work

Different models fail differently. Saarthi's cross-model commands use that:

- `/multi-plan` — one model drafts, others critique, you get a reconciled plan with a decisions log.
- `/multi-review` — independent reviews of the same diff from Codex, Gemini and/or Claude, merged into one table with a verdict per finding.
- `/multi-execute` — one implements, another reviews, loop until approved.

They call whichever CLIs you have installed (`codex exec`, `gemini -p`, `claude -p`), or the Python client in `src/llm` with your own API keys.

## Part 5 — Teams

- Commit `.saarthi/installed.json`? No — commit the *generated harness files* only if your team wants identical setups; otherwise each developer runs `saarthi setup`.
- Share conventions through promoted skills, not personal memory.
- Run Saarthi Shield in CI (`integrations/github-action`) so agent configs get reviewed like code.
- Use `.saarthi/config.json` for project-wide blocked commands and protected paths.

## Part 6 — Extending

Write skills for your domain (`saarthi new skill`), add an eval case, and run `saarthi eval` to make sure it triggers when it should and doesn't collide with others. See [docs/guide-authoring.md](docs/guide-authoring.md).
