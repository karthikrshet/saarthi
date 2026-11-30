---
name: ci-cd-pipelines
description: "CI/CD with GitHub Actions (or similar): fast feedback, caching, matrix builds, security scans, environments and OIDC deploys."
tags: [devops]
---

# Ci Cd Pipelines

## When to use

- Setting up or speeding up CI

## Procedure

1. Run lint, typecheck, tests in parallel jobs
2. Cache dependencies
3. Pin actions to SHAs
4. Use OIDC for cloud credentials
5. Gate deploys with environments and approvals

## Checklist

- [ ] PR feedback under 10 minutes
- [ ] Least-privilege tokens (permissions: block)

## Anti-patterns

- Long-lived cloud keys in secrets
- Unpinned third-party actions
