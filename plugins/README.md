# Plugins

Saarthi ships native plugin packages generated from the repository root by `npm run build:plugins`.
Never edit the generated files by hand — change the source and regenerate.

| Harness | Manifest | Marketplace | Install |
|---|---|---|---|
| Claude Code | [`.claude-plugin/plugin.json`](../.claude-plugin/plugin.json) | [`.claude-plugin/marketplace.json`](../.claude-plugin/marketplace.json) | `/plugin install saarthi --marketplace karthikrshet/saarthi` |
| Codex | [`.codex-plugin/plugin.json`](../.codex-plugin/plugin.json) | [`.agents/plugins/marketplace.json`](../.agents/plugins/marketplace.json) | `codex plugin marketplace add karthikrshet/saarthi` |
| Every other harness | — | — | `npx github:karthikrshet/saarthi install --target <harness>` |

What each plugin contains:

- **Claude Code:** agents, skills, commands, hooks (`hooks/hooks.json`), default MCP server (`.mcp.json`). Rules are not part of the plugin format; add them with `saarthi install --only rules`.
- **Codex:** skills and the default MCP server.

Plugin formats for Antigravity, Grok, Qoder and others are still settling; until they stabilise, use the project installer for those tools.
