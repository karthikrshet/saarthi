---
name: prompt-caching
description: "Reduce LLM cost and latency with prompt caching: stable prefixes, cache breakpoints and measuring hit rate."
tags: [ai-agents, performance]
---

# Prompt Caching

## When to use

- Repeated large system prompts, documents or tool definitions

## Procedure

1. Order prompt as tools → system → stable context → variable input
2. Mark cache breakpoints at the end of stable sections
3. Avoid timestamps or random IDs in the prefix
4. Measure cache_read vs input tokens

## Checklist

- [ ] Cache hit rate tracked

## Anti-patterns

- Changing system prompt per request
