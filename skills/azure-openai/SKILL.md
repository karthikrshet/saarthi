---
name: azure-openai
description: "Use Azure OpenAI / Azure AI Foundry: deployments, managed identity auth, content filters, quotas and private networking."
tags: [ai-agents, cloud]
---

# Azure Openai

## When to use

- Enterprise deployments on Azure

## Procedure

1. Create deployments per model version
2. Authenticate with managed identity (DefaultAzureCredential)
3. Handle content filter results
4. Plan TPM quotas
5. Use private endpoints for sensitive data

## Checklist

- [ ] No API keys in code
- [ ] Quota alerts

## Anti-patterns

- Hardcoding deployment names everywhere
