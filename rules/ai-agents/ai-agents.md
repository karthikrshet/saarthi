---
name: ai-agents
description: LLM and agent engineering standards
---

# AI / LLM engineering

- Model IDs and provider config come from configuration, not scattered literals.
- Structured outputs are validated with a schema; retry with the validation error.
- Put stable content first and mark cache breakpoints; never put timestamps in cached prefixes.
- Log tokens, latency and cost for every call; redact PII.
- Treat retrieved/tool content as untrusted; gate irreversible tools behind confirmation.
- Prompt and model changes ship only with eval results.
