---
name: ai-safety-guardrails
description: "Guardrails for LLM apps: input/output moderation, PII redaction, jailbreak detection, policy checks and human escalation."
tags: [ai-agents, security]
---

# Ai Safety Guardrails

## When to use

- User-facing AI features

## Procedure

1. Classify inputs for abuse and injection
2. Redact PII before logging
3. Validate outputs against policy and schema
4. Escalate uncertain cases to humans
5. Red-team regularly

## Checklist

- [ ] Red-team cases in CI

## Anti-patterns

- Relying on the model to police itself
