# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Fixed

- `guard-bash` blocks `rm -rf ~/`, `rm -r -f /` and other spellings, and a force-push to main when `--force` comes last or the branch has a `+`.

## [1.2.0] — 2026-12-01

### Added

- `saarthi status`: one-screen overview of install, health, per-turn context cost, Shield grade, instincts and the last session.
- `saarthi hooks list|enable|disable|profile`: per-project hook control and hook profiles (`minimal`, `standard`, `strict`; also `SAARTHI_HOOK_PROFILE`).
- `saarthi skills stats`: which installed skills are used, from the new skill-tracker hook.
- Claude Code status line (`--statusline`): model, project and branch, context used, session cost and instincts. Never replaces an existing status line.
- Hooks: `config-protection` (blocks weakening linters/type checkers/coverage and skipping tests), `dev-server-guard` (no foreground dev servers), `skill-tracker`, and opt-in `push-review-gate` (`--pack strict`).
- 13 agents: code-simplifier, silent-failure-hunter, pr-test-analyzer, type-design-analyzer, comment-analyzer, spec-miner, and React, Vue, Angular, Flutter, C++, Django and FastAPI reviewers.
- 25 skills: testing for Python, Go, Rust, Java, Kotlin, C#, C++ and React; Vue, Angular, React Native, Flutter, Laravel, Rails, C++, Prisma and MySQL patterns; hexagonal architecture, change-impact analysis, production readiness, browser QA, SEO, regex-vs-LLM, token budgets and parallel agents with git worktrees.
- 16 commands: /quality-gate, /review-pr, /status, /skill-health, /hooks, /project-init, /update-codemaps, /evolve, /instinct-export, /instinct-import, /impact, /simplify, /silent-failures, /spec-from-code, /worktrees, /browser-qa.
- Rule packs and install packs for React, Vue, Angular, C++ and Flutter/Dart.

### Changed

- Releases are cut automatically from `main` when `VERSION` changes; the npm tarball is attached to each GitHub release.

## [1.1.0] — 2026-11-30

### Added

- 9 more harness adapters (20 total): Kimi Code, Trae, CodeBuddy, Qoder, Grok CLI, Hermes Agent, Pi, OpenClaw, AdaL (best-effort layouts).
- Context modes (`contexts/`, `/mode`, `saarthi context`) and workflow playbooks (`workflows/`, `/workflow`, `saarthi workflow`).
- Legacy command aliases (`legacy-command-shims/`, `--pack legacy`).
- Python package `saarthi-llm` (`src/llm`): provider-neutral client for Claude, OpenAI, Gemini and Ollama; cross-model review CLI; local dashboard (`saarthi_dashboard.py`).
- GitHub Action (`action.yml`) and pre-commit hooks (`.pre-commit-hooks.yaml`) for Saarthi Shield; Husky guide.
- Scaffold templates (`scaffolds/`), default config and JSON schema (`config/`, `schemas/config.schema.json`).
- Generated `COMMANDS-QUICK-REF.md` and `docs/catalog.md`.
- Root guides: shortform, longform and security; `SOUL.md`, `TROUBLESHOOTING.md`, `SPONSORING.md`, `SPONSORS.md`, `agent.yaml`, `VERSION`.
- READMEs in Simplified Chinese, Japanese, Spanish, Portuguese (Brazil), German, Kannada and Tamil.
- Tooling: ESLint, Prettier, markdownlint, commitlint, gitleaks, ruff, `.tool-versions`, CodeRabbit and Greptile review configs; CI jobs for each.
- Contributor configs for Claude Code, Cursor, VS Code, Zed, Gemini CLI and Copilot.

## [1.0.0] — 2026-11-30

### Added

- Zero-dependency CLI: `setup`, `install`, `doctor`, `repair`, `list-installed`, `uninstall`, `scan`, `budget`, `cost`, `memory`, `catalog`, `new`, `validate`, `eval`.
- Install engine with per-file checksums, managed blocks, owned JSON keys, conflict detection and clean uninstall.
- Adapters for 11 harnesses: Claude Code, Codex, Cursor, OpenCode, Gemini CLI, Qwen Code, GitHub Copilot, Windsurf, Kiro, Antigravity, Zed.
- 68 agents, 149 skills, 84 commands, 21 rules in 16 packs, 13 hooks, 13 MCP server definitions.
- Saarthi Shield security scanner with A–F grading and SARIF output.
- Session memory, continuous-learning instincts and pre-compact snapshots.
- Cross-model commands (`/multi-review`, `/multi-plan`, `/multi-execute`).
- Claude Code and Codex plugin marketplaces.
