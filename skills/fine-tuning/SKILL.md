---
name: fine-tuning
description: "Decide when and how to fine-tune (vs prompting/RAG): data curation, formats, training, evaluation and deployment."
tags: [ai-agents, data-ml]
---

# Fine Tuning

## When to use

- Consistent style/format needs, latency/cost reduction at scale

## Procedure

1. Try prompting and RAG first
2. Curate a clean, deduplicated dataset
3. Hold out an eval set
4. Train with the provider or LoRA
5. Compare against the base model on evals
6. Monitor drift

## Checklist

- [ ] Eval improvement proven

## Anti-patterns

- Fine-tuning to add knowledge that changes often
