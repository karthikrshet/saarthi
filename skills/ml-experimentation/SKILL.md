---
name: ml-experimentation
description: "Reproducible ML experiments: baselines, data splits, tracking, seeds and honest evaluation."
tags: [data-ml]
---

# Ml Experimentation

## When to use

- Training or fine-tuning models

## Procedure

1. Establish a simple baseline
2. Split data without leakage
3. Fix seeds and versions
4. Track runs (MLflow/W&B)
5. Report metrics with confidence intervals
6. Do error analysis

## Checklist

- [ ] Test set untouched during tuning

## Anti-patterns

- Tuning on the test set
