---
name: aws-bedrock
description: "Use AWS Bedrock: Converse API, model access, IAM, guardrails, knowledge bases and cross-region inference."
tags: [ai-agents, cloud]
---

# Aws Bedrock

## When to use

- LLM features on AWS

## Procedure

1. Enable model access per region
2. Use the Converse API for a uniform interface
3. Scope IAM to bedrock:InvokeModel on specific models
4. Add Bedrock Guardrails
5. Use provisioned throughput only when justified

## Checklist

- [ ] IAM least privilege
- [ ] Costs tagged

## Anti-patterns

- Wildcard bedrock:* permissions
