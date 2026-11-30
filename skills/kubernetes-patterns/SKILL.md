---
name: kubernetes-patterns
description: "Kubernetes workloads: resources, probes, autoscaling, disruption budgets, config and secrets."
tags: [devops, cloud]
---

# Kubernetes Patterns

## When to use

- Deploying to Kubernetes

## Procedure

1. Set requests/limits
2. Configure readiness, liveness and startup probes
3. HPA on meaningful metrics
4. PDB for availability
5. Secrets via external secret store

## Checklist

- [ ] Pods run as non-root

## Anti-patterns

- No resource limits
- Liveness probes that check dependencies
