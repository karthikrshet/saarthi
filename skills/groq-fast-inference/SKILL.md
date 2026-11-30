---
name: groq-fast-inference
description: Use low-latency inference providers (Groq, Cerebras, Together, Fireworks) behind an OpenAI-compatible client with fallbacks.
tags: [ai-agents, performance]
---

# Groq Fast Inference

## When to use

- Latency-critical features, voice, autocomplete

## Procedure

1. Use an OpenAI-compatible client with a configurable base URL
2. Measure latency p50/p95
3. Add fallback to a second provider
4. Watch rate limits

## Checklist

- [ ] Fallback tested

## Anti-patterns

- Single provider with no fallback for critical paths
