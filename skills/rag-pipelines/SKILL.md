---
name: rag-pipelines
description: "Retrieval-augmented generation: chunking, embeddings, hybrid search, reranking, citations and evaluation."
tags: [ai-agents, data-ml]
---

# Rag Pipelines

## When to use

- Question answering over documents or code

## Procedure

1. Chunk by structure (headings, functions)
2. Store metadata for filtering
3. Use hybrid BM25 + vector retrieval
4. Rerank top candidates
5. Cite sources in answers
6. Evaluate recall@k and faithfulness

## Checklist

- [ ] Eval set exists
- [ ] Index refresh strategy

## Anti-patterns

- Fixed-size chunks that split code mid-function
