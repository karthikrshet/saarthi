---
name: cost-aware-llm-usage
description: "Keep agent sessions cheap: right-size models, cache-friendly prompts, subagents for search, and tracking with `saarthi cost`."
tags: [core, context, ai-agents]
---

# Cost Aware Llm Usage

## When to use

- Long or repeated sessions
- Team cost reviews

## Procedure

1. Use smaller models for search and summarisation
2. Keep CLAUDE.md and rules stable to maximise cache hits
3. Use subagents to keep large outputs out of the main context
4. Review `saarthi cost --by model` weekly

## Checklist

- [ ] Cache hit rate above 60%
- [ ] Expensive model used only where needed

## Anti-patterns

- Switching MCP servers mid-session (busts cache)
- Dumping large logs into context
