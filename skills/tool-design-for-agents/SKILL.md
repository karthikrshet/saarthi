---
name: tool-design-for-agents
description: "Design tools that agents use well: few tools, precise names and descriptions, tight schemas, concise outputs and actionable errors."
tags: [ai-agents]
---

# Tool Design For Agents

## When to use

- MCP servers, function calling, agent tool sets

## Procedure

1. Map user jobs to a small set of tools
2. Write descriptions that say when to use the tool
3. Constrain inputs with enums and formats
4. Return only what the agent needs, paginated
5. Make errors explain how to recover

## Checklist

- [ ] Tool count small
- [ ] Outputs token-efficient

## Anti-patterns

- One tool per API endpoint
- Dumping raw JSON blobs
