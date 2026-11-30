---
name: langchain-langgraph
description: "Build agent workflows with LangChain and LangGraph: graphs, state, tools, checkpoints, human-in-the-loop and LangSmith tracing."
tags: [ai-agents, python]
---

# Langchain Langgraph

## When to use

- Stateful multi-step agents in Python or JS

## Procedure

1. Model the workflow as a graph with explicit state
2. Keep nodes small and testable
3. Use checkpointers for persistence
4. Add interrupt points for human approval
5. Trace with LangSmith or OpenTelemetry

## Checklist

- [ ] State schema typed
- [ ] Graph tested node by node

## Anti-patterns

- Deep chains of abstractions you cannot debug
