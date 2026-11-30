---
name: code-review-checklist
description: "Structured code review: correctness, security, performance, readability and tests, with severity-ranked findings."
tags: [core, review]
---

# Code Review Checklist

## When to use

- Reviewing a PR or diff

## Procedure

1. Understand the intent from the PR/issue
2. Read the diff with surrounding code
3. Check correctness and error paths
4. Check security and data handling
5. Check performance hot spots
6. Check tests and docs
7. Write findings by severity with fixes

## Checklist

- [ ] Every finding has a location and fix
- [ ] Verdict stated

## Anti-patterns

- Style nitpicks before correctness
- Approving without running anything
