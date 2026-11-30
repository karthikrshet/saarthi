# Memory guide

Saarthi keeps memory in your project, in plain files you can read, edit and delete.

```text
.saarthi/memory/
  sessions/<timestamp>.md      written by the session-end hook or /save-session (last 30 kept)
  compactions/<timestamp>.md   written by the pre-compact hook
  instincts.jsonl              learned preferences with confidence scores
  codemap.md                   written by /onboard
```

## Instincts

An instinct is one short, imperative rule ("Use pnpm, not npm"). Lifecycle:

1. **Captured** by `learn-instincts` when your message contains a correction or a preference (`always…`, `never…`, `no, use…`, `we prefer…`). Starts at confidence 0.4.
2. **Reinforced** each time the same correction repeats (+0.15, capped at 1.0).
3. **Applied**: instincts with confidence ≥ 0.5 are injected at session start.
4. **Promoted**: `saarthi memory promote` writes instincts ≥ 0.8 into `.claude/skills/project-instincts/SKILL.md`, so they load on demand.
5. **Pruned**: `saarthi memory prune --min-confidence 0.3 --older-than 30`.

Add one by hand: `saarthi memory add "Wrap money in the Money value object" --tag payments`.

## Sharing with your team

Memory is git-ignored by default because it is personal. To share conventions, promote instincts into a skill and commit that skill.
