# Troubleshooting

Start with `npx github:karthikrshet/saarthi doctor --verbose`. It reports missing or modified files, duplicate installs and version drift.

## Install

| Symptom | Cause | Fix |
|---|---|---|
| `Unknown target "x"` | Typo or unsupported harness | `saarthi install --help` lists targets |
| "N file(s) skipped because you edited them" | You changed an installed file | Keep your edit, or `saarthi repair --force` to restore |
| Agents/skills appear twice in Claude Code | Plugin **and** project install both active | Use one: `/plugin uninstall saarthi` or `saarthi uninstall` |
| `--scope user` rejected for Cursor/Codex | User scope is Claude-only | Install per project for other harnesses |
| Nothing installed for Windsurf/Antigravity MCP | Those tools only read global MCP config | Add servers in the tool's settings UI |

## Hooks

| Symptom | Fix |
|---|---|
| A command you need is blocked | Run it yourself, or set `SAARTHI_DISABLE_GUARD_BASH=1` for that session, or add an exception by disabling the hook in `.saarthi/config.json` |
| Hooks don't run | Check `.claude/settings.json` has `hooks` entries and `node` is on PATH for the shell Claude Code uses (`which node`) |
| "Source files changed but no tests…" on every stop | Run the checks, or disable `typecheck-nudge` in `.saarthi/config.json` for exploratory sessions |
| Formatter didn't run | `format-on-edit` only uses formatters already installed in the project (prettier, biome, ruff, black, gofmt, rustfmt) |
| Windows: hook fails with path errors | Update to the latest Saarthi; hooks normalise paths. Report with `saarthi doctor --verbose` output |

## Memory

| Symptom | Fix |
|---|---|
| No session summary written | The `session-end` hook needs the transcript path from the harness — Claude Code only. Use `/save-session` elsewhere |
| Wrong instinct learned | `saarthi memory list`, then `saarthi memory forget <id>` |
| Too many instincts | `saarthi memory prune --min-confidence 0.4` |

## Cost and context

| Symptom | Fix |
|---|---|
| `saarthi cost` shows nothing | Transcripts live in `~/.claude/projects`; pass `--transcripts <dir>` if yours differ |
| High per-turn budget | `saarthi budget` → move long rules into skills, disable unused MCP servers, use the `minimal` profile |
| Low cache hit rate | Keep `CLAUDE.md` and rules stable during a session; avoid toggling MCP servers mid-task |

## Shield

| Symptom | Fix |
|---|---|
| False positive on a test fixture | Build fake keys at runtime in tests, or move fixtures under `tests/` (excluded in repo mode) |
| Grade lower than expected | `saarthi scan --json` lists every finding with its rule ID; low-severity findings cost at most one grade |

Still stuck? [Open an issue](https://github.com/karthikrshet/saarthi/issues/new/choose) with `saarthi --version`, your harness, and `saarthi doctor --verbose` output (redact secrets).
