---
name: production-readiness
description: "Production readiness review before launch: SLOs, monitoring, alerts, runbooks, scaling, backups, security and on-call."
tags: [devops, quality]
---

# Production Readiness

## When to use

- Before launching a service or major feature

## Procedure

1. Define SLOs and dashboards
2. Add alerts with runbooks
3. Load test to expected peak plus margin
4. Verify backups and restore
5. Run security review and dependency audit
6. Confirm on-call ownership

## Checklist

- [ ] Runbook per alert
- [ ] Rollback tested

## Anti-patterns

- Launching without anyone on call
