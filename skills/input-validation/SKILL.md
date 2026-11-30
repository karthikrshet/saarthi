---
name: input-validation
description: Validate and parse all untrusted input at system boundaries with schemas (zod, pydantic, class-validator, go-playground/validator).
tags: [core, security, backend]
---

# Input Validation

## When to use

- HTTP handlers, queue consumers, CLI args, file uploads, LLM outputs

## Procedure

1. Define a schema per boundary
2. Parse, do not just validate: produce typed data
3. Reject unknown fields where safe
4. Limit sizes and lengths
5. Return clear 4xx errors

## Checklist

- [ ] Every external input parsed
- [ ] Size limits set
- [ ] Errors do not leak internals

## Anti-patterns

- Trusting TypeScript types for runtime data
- Validating deep inside business logic
