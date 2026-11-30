# Architecture

```text
            ┌──────────────── source of truth (repo root) ────────────────┐
            │ agents/  skills/  commands/  rules/  hooks/registry.json    │
            │ mcp-configs/  manifests/profiles.json  schemas/tags.json     │
            └───────────────┬───────────────────────────────┬─────────────┘
                            │ loadCatalog()                 │ scripts/build-plugins.js
                            ▼                               ▼
                 select(profile, packs)          .claude-plugin/  .codex-plugin/
                            │                    hooks/hooks.json  .mcp.json
                            ▼
          TARGETS[harness].render(selection) → operations
             file | block (managed section) | json (owned key) | json-array (owned items)
                            │
                            ▼
          applyOps() → writes + .saarthi/installed.json (sha256 per file)
                            │
          doctor / repair / uninstall read the manifest
```

## Design decisions

- **Zero runtime dependencies.** The CLI and hooks use only Node's standard library, which keeps the supply-chain surface to this repository.
- **Operations, not file copies.** Adapters return declarative operations. The engine owns conflict detection, checksums, idempotency and reversal, so a new harness adapter is ~30 lines and gets safe uninstall for free.
- **Ownership is explicit.** Managed blocks are delimited with `saarthi:<id>:start/end` markers; JSON array items are owned when they reference `.saarthi/hooks`; JSON keys are recorded individually.
- **User edits win.** A file whose hash differs from the recorded one is treated as user-owned.
- **Hooks are CommonJS (`.cjs`).** They run inside user projects whose `package.json` may set `"type": "module"`.
- **Generated artifacts are checked in CI.** `build-plugins --check` fails if plugin manifests drift from the source.
