---
name: feature-flags
description: "Feature flags for safe rollout: flag types, targeting, kill switches and cleanup."
tags: [backend, devops]
---

# Feature Flags

## When to use

- Risky changes, gradual rollouts, experiments

## Procedure

1. Wrap new behaviour in a flag
2. Default off
3. Roll out by percentage or cohort
4. Monitor
5. Remove the flag after full rollout

## Checklist

- [ ] Flag has an owner and removal date

## Anti-patterns

- Permanent flags nobody removes
