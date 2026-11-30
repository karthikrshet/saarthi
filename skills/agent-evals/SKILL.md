---
name: agent-evals
description: "Evaluate agents and prompts: golden sets, graders, regression tracking, variance and cost."
tags: [ai-agents, testing]
---

# Agent Evals

## When to use

- Changing prompts, models or tools

## Procedure

1. Build a set of real and adversarial cases
2. Define graders (deterministic first, rubric/model-graded second)
3. Run baseline several times
4. Change one variable
5. Track pass rate, cost and latency in CI

## Checklist

- [ ] Variance measured
- [ ] Failures categorised

## Anti-patterns

- Evaluating on three hand-picked examples
