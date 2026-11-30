---
name: openai-api
description: "Build on the OpenAI API: Responses API, function calling, structured outputs, streaming, embeddings and the Agents SDK."
tags: [ai-agents]
---

# Openai Api

## When to use

- Features using OpenAI models

## Procedure

1. Use the official SDK
2. Prefer the Responses API for new work
3. Use strict JSON schema structured outputs
4. Stream for UX
5. Use the Agents SDK for multi-step agents with handoffs and guardrails
6. Track usage and set budgets

## Checklist

- [ ] Strict schemas validated
- [ ] Timeouts set

## Anti-patterns

- Parsing JSON out of free text
