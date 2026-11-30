---
name: structured-outputs
description: Get reliable structured data from LLMs with JSON schema/tool use, validation, repair and retries.
tags: [ai-agents]
---

# Structured Outputs

## When to use

- Extraction, classification, routing

## Procedure

1. Define a strict schema
2. Use native structured output or tool calling
3. Validate with zod/pydantic
4. Retry with the validation error on failure
5. Log failures for prompt fixes

## Checklist

- [ ] Schema validated on every response

## Anti-patterns

- Trusting the model to emit valid JSON without validation
