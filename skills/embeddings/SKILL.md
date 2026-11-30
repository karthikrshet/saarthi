---
name: embeddings
description: "Generate and manage embeddings: model choice, dimensions, normalisation, batching, caching and evaluation."
tags: [ai-agents, data-ml]
---

# Embeddings

## When to use

- Search, clustering, dedupe, RAG

## Procedure

1. Choose a model by language and domain (multilingual for Indic text)
2. Batch requests
3. Cache by content hash
4. Normalise vectors for cosine
5. Evaluate retrieval on labelled queries

## Checklist

- [ ] Content-hash cache
- [ ] Model version tracked

## Anti-patterns

- Re-embedding unchanged content every run
