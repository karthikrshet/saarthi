---
name: context-budget
description: "Measure and reduce per-turn context cost: always-on rules, memory files, agent/skill descriptions and MCP tool schemas."
tags: [core, context]
---

# Context Budget

## When to use

- Responses getting slow or expensive
- Many MCP servers enabled
- CLAUDE.md growing

## Procedure

1. Run `saarthi budget`
2. Move rarely-needed rules into skills
3. Disable unused MCP servers per project
4. Shorten long descriptions without losing trigger words
5. Re-measure

## Checklist

- [ ] Always-on context under ~5k tokens
- [ ] Every MCP server is used

## Anti-patterns

- Pasting whole docs into CLAUDE.md
- Enabling every MCP server globally
