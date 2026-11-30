# Saarthi — contributor instructions for coding agents (AGENTS.md)

This repository *is* an agent harness. You are editing the source of truth that gets installed into other projects.

## Layout
- `src/` — zero-dependency Node ESM CLI. `src/lib/apply.js` is the install engine; `src/targets/index.js` holds harness adapters.
- `agents/`, `skills/`, `commands/`, `rules/` — Markdown with frontmatter; tags must exist in `schemas/tags.json`.
- `hooks/registry.json` is the hook source; `hooks/hooks.json`, `.claude-plugin/`, `.codex-plugin/`, `.agents/plugins/`, `.mcp.json` are **generated** — run `npm run build:plugins`, never hand-edit.
- Hook scripts are CommonJS (`.cjs`) on purpose and must stay dependency-free and fast (<1s).

## Rules
- Do not add runtime dependencies.
- Every behaviour change in `src/` or `hooks/` needs a test in `tests/`.
- Keep `rules/` files short — they are loaded on every turn in user projects.
- Run before finishing: `npm run validate && npm run eval && npm test && npm run build:plugins -- --check`.
