---
name: session-memory
description: "Save and resume work across sessions: write a structured summary of goal, decisions, files and next steps; load it at the start of the next session."
tags: [core, memory]
---

# Session Memory

## When to use

- Ending a session mid-task
- Before /compact
- Starting work on a task from yesterday

## Procedure

1. Write goal, status, decisions (with reasons), files touched, commands to run, next steps
2. Save to .saarthi/memory/sessions/<timestamp>.md
3. On resume, read the latest summary and the git log since
4. Confirm the next step before continuing

## Example

```markdown
# Session 2026-11-30-1840
**Goal:** add UPI autopay mandates
**Status:** mandate create + webhook done; cancel flow pending
**Decisions:** store mandate state machine in DB (not gateway) — gateway API is eventually consistent
**Next:** implement `POST /mandates/:id/cancel`, test duplicate webhook
```

## Checklist

- [ ] Next step is concrete
- [ ] Decisions have reasons
- [ ] No secrets saved

## Anti-patterns

- Summaries that only list files
- Relying on chat history that will be compacted
