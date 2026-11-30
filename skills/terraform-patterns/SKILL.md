---
name: terraform-patterns
description: "Terraform/OpenTofu: module structure, remote state, workspaces vs directories, plan review and drift."
tags: [devops, cloud]
---

# Terraform Patterns

## When to use

- Infrastructure as code

## Procedure

1. Small composable modules
2. Remote state with locking
3. Separate state per environment;fmt/validate/tflint in CI
4. Review plans for destroys

## Checklist

- [ ] No hardcoded credentials

## Anti-patterns

- One giant root module
