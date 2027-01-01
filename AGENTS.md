# Saarthi — contributor instructions for coding agents (AGENTS.md)

This repository *is* an agent harness. You are editing the source of truth that gets installed into other projects.

## Layout

- `src/` — zero-dependency Node ESM CLI. `src/lib/apply.js` is the install engine; `src/targets/index.js` holds harness adapters.
- `agents/`, `skills/`, `commands/`, `rules/` — Markdown with frontmatter; tags must exist in `schemas/tags.json`.
- `hooks/registry.json` is the hook source; `hooks/hooks.json`, `.claude-plugin/`, `.codex-plugin/`, `.agents/plugins/`, `.mcp.json` are **generated** by `npm run build:plugins`; `COMMANDS-QUICK-REF.md` and `docs/catalog.md` by `npm run build:docs`; each harness folder's `README.md` (`.kimi/`, `.kiro/`, …) by `npm run build:guides`. Never hand-edit them.
- `src/llm/` is a separate Python package (stdlib only) with its own tests in `tests/python`.
- Hook scripts are CommonJS (`.cjs`) on purpose and must stay dependency-free and fast (<1s).

## Rules

- Do not add runtime dependencies.
- Every behaviour change in `src/` or `hooks/` needs a test in `tests/`.
- Keep `rules/` files short — they are loaded on every turn in user projects.
- Run before finishing: `npm run check && npm run lint && npm run test:py`.
