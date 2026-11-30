---
name: skill-authoring
description: "Write high-quality skills for agent harnesses: trigger-precise descriptions, procedures, checklists, anti-patterns and progressive disclosure."
tags: [core, ai-agents, docs]
---

# Skill Authoring

## When to use

- Adding a skill to Saarthi or a project

## Procedure

1. Run `saarthi new skill <name>`
2. Write the description as what + when (it decides triggering)
3. Keep SKILL.md under ~300 lines; move details to reference files
4. Add an eval case to evals/
5. Run `saarthi validate` and `saarthi eval`

## Checklist

- [ ] Description under 1024 chars with trigger words
- [ ] No collisions with existing skills

## Anti-patterns

- Vague descriptions like "helps with code"
- Giant skills that load everything
