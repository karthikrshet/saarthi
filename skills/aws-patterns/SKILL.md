---
name: aws-patterns
description: "AWS fundamentals for app teams: IAM least privilege, VPC basics, managed services choice, cost controls."
tags: [cloud]
---

# Aws Patterns

## When to use

- Deploying on AWS

## Procedure

1. Use roles not users
2. Scope IAM policies
3. Prefer managed services (RDS, SQS, Lambda) where they fit
4. Tag everything
5. Set budgets and alerts

## Checklist

- [ ] No wildcard IAM in production

## Anti-patterns

- Public S3 buckets by accident
