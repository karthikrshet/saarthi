---
name: plan-first
description: "Plan before coding: use for any change touching more than one file or with unclear scope. Produces a phased plan with verification steps before implementation starts."
tags: [core, workflow]
---

# Plan First

## When to use

- Feature work, refactors, migrations
- The request is ambiguous or touches unfamiliar code
- Anything expensive to undo

## Procedure

1. Restate the goal and the definition of done
2. Read the relevant code before proposing changes
3. List assumptions and open questions; ask only the ones that change the plan
4. Split into phases that each end with a passing check
5. Name the files, tests and verify command per phase
6. Get a quick confirmation on the plan for risky work, then execute phase by phase

## Example

```markdown
## Phase 1 — Data model (verify: `npm test -- user.repo`)
- add `users.timezone` column (migration 0042, nullable)
- repo: read/write timezone; tests first
## Phase 2 — API (verify: `npm run test:e2e -- profile`)
```

## Checklist

- [ ] Every phase has a verify command
- [ ] Risks and rollback named
- [ ] Out-of-scope list written

## Anti-patterns

- Starting to edit before reading the code
- Plans with vague steps like "update logic"
- One giant phase with no checkpoints
