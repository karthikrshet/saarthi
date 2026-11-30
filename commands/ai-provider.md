---
description: Integrate or switch an LLM provider (Claude, OpenAI, Gemini, Azure OpenAI, Bedrock, Ollama, Groq) behind a clean interface
argument-hint: "[provider]"
tags: [ai-agents]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **llm-app-engineer** agent and follow the **model-routing** skill.

1. Identify current LLM call sites
2. Introduce a provider interface with config-driven model IDs
3. Implement the target provider using its skill
4. Add fallbacks and usage logging
5. Run evals on both providers and compare

Finish with a short summary: what changed, how it was verified, and anything left open.
