---
name: documentation-sync
description: Keep README, docs and examples in sync with code changes.
tags: [core, docs]
---

# Documentation Sync

## When to use

- After changing behaviour, flags, env vars or setup

## Procedure

1. Grep docs for affected names
2. Update text and examples
3. Run documented commands
4. Add a changelog entry

## Checklist

- [ ] Quick start works from scratch
- [ ] Env vars documented

## Anti-patterns

- Docs updated in a separate PR months later
