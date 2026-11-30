---
name: gemini-api
description: "Build on Google Gemini (AI Studio / Vertex AI): multimodal inputs, function calling, structured output, context caching and grounding."
tags: [ai-agents]
---

# Gemini Api

## When to use

- Features using Gemini models

## Procedure

1. Use the Google GenAI SDK
2. Choose AI Studio for prototypes, Vertex for production/IAM
3. Use responseSchema for structured output
4. Use context caching for large repeated context
5. Handle safety blocks explicitly

## Checklist

- [ ] Safety-block handling
- [ ] Region and data residency checked

## Anti-patterns

- Ignoring finishReason SAFETY
