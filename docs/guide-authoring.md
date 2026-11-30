# Authoring guide: skills, agents, commands, rules

## Skills

```bash
node bin/saarthi.js new skill webhook-retries
```

- **The description decides when a skill triggers.** Write *what it does* + *when to use it*, with the words users actually type. Keep it under 1024 characters.
- Body: When to use → Procedure → Example (optional) → Checklist → Anti-patterns. Keep `SKILL.md` short; put long material in reference files next to it.
- Tag it (see `schemas/tags.json`) so profiles and packs can select it.
- Add at least one case to `evals/skill-triggers.json` and run `npm run eval`. The eval also reports skills whose descriptions collide.

## Agents

- One clear role. The description starts with "Use when…" or "Use to…".
- Restrict `tools` to what the role needs (reviewers are read-only).
- Choose `model` deliberately: `opus` for planning/architecture/security, `sonnet` for most work, `haiku` for docs and exploration.
- Always include **Process**, **What to check**, **Output** and **Boundaries**.

## Commands

Commands are thin. They name the agent and skill to use, list 3–6 steps and say how to finish. `$ARGUMENTS` is replaced with what the user typed.

## Rules

Rules are always loaded, so every line costs tokens on every turn. Keep each rule file under ~15 lines. If it needs examples, it should be a skill.

## Before opening a PR

```bash
npm run validate && npm run eval && npm test && npm run build:plugins
```
