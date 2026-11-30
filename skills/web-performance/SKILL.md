---
name: web-performance
description: "Core Web Vitals: LCP, INP, CLS; bundle size, images, fonts and caching."
tags: [frontend, performance]
---

# Web Performance

## When to use

- Slow pages, poor Lighthouse scores

## Procedure

1. Measure with Lighthouse and field data
2. Optimise LCP element (preload, size, priority)
3. Reduce JS and split bundles
4. Reserve space to avoid CLS
5. Defer non-critical scripts
6. Cache static assets

## Checklist

- [ ] Budgets set in CI

## Anti-patterns

- Optimising without measuring field data
