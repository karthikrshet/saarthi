---
name: model-routing
description: Route requests across models and providers by task difficulty, latency and cost, with fallbacks and evals per route.
tags: [ai-agents, performance]
---

# Model Routing

## When to use

- High-volume LLM workloads

## Procedure

1. Classify tasks by difficulty
2. Route easy tasks to small models
3. Escalate on low confidence or validation failure
4. Add provider fallbacks
5. Evaluate each route

## Checklist

- [ ] Quality measured per route

## Anti-patterns

- Routing by guesswork without evals
