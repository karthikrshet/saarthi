---
name: research-first
description: "Research before building: check official docs, changelogs and existing code for an API, library or pattern before writing code that depends on it."
tags: [core, research]
---

# Research First

## When to use

- Using a library or API version you have not used recently
- Choosing between libraries
- Any claim about current behaviour of external tools

## Procedure

1. Search the codebase for existing usage
2. Read official docs for the exact version in the lockfile
3. Check the changelog for breaking changes
4. Prototype the smallest call
5. Record findings with links in the plan

## Checklist

- [ ] Version confirmed from lockfile
- [ ] Docs link recorded
- [ ] Deprecated APIs avoided

## Anti-patterns

- Coding from memory against a fast-moving API
- Copying snippets from old blog posts
