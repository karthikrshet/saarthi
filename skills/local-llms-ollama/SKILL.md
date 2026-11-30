---
name: local-llms-ollama
description: "Run local/open-weight models with Ollama, llama.cpp or vLLM: model choice, quantisation, OpenAI-compatible endpoints and evaluation."
tags: [ai-agents]
---

# Local Llms Ollama

## When to use

- Privacy-sensitive or offline workloads, cost reduction, dev loops

## Procedure

1. Pick a model sized for the hardware
2. Choose quantisation (Q4/Q5/Q8) by quality needs
3. Serve via Ollama or vLLM with an OpenAI-compatible API
4. Evaluate against your eval set vs hosted models
5. Pin model versions/digests

## Checklist

- [ ] Eval parity measured
- [ ] Model digest pinned

## Anti-patterns

- Assuming local models match hosted quality without evals
