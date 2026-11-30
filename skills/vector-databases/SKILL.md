---
name: vector-databases
description: "Choose and use vector stores (pgvector, Qdrant, Pinecone, Weaviate, Chroma): index types, filtering, hybrid search and tenancy."
tags: [ai-agents, database]
---

# Vector Databases

## When to use

- Semantic search, RAG, recommendations

## Procedure

1. Start with pgvector if you already run Postgres
2. Pick HNSW vs IVF by size and recall needs
3. Store metadata for filtering and tenancy
4. Combine with keyword search
5. Re-embed on model change with versioning

## Checklist

- [ ] Embedding model version stored
- [ ] Recall measured

## Anti-patterns

- Mixing embeddings from different models in one index
