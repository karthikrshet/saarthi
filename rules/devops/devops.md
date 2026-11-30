---
name: devops
description: DevOps standards
---

# DevOps

- Pin base images and CI actions (by version or SHA).
- Containers run as non-root with healthchecks.
- Cloud credentials via OIDC/managed identity, never long-lived keys in CI.
- `terraform plan` reviewed before any apply; never apply or destroy without explicit approval.
- Every deploy has a rollback path.
