<div align="center">

<img src="assets/logo.png" width="120" alt="Saarthi logo — a chariot wheel" />

# Saarthi

**The charioteer for your coding agents.**

Agents, skills, slash commands, hooks, rules, memory, a security shield and cost tracking —
installed once, enforced every session, across 11 AI coding harnesses.

[![CI](https://github.com/karthikrshet/saarthi/actions/workflows/ci.yml/badge.svg)](https://github.com/karthikrshet/saarthi/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/saarthi-harness?color=ff9933)](https://www.npmjs.com/package/saarthi-harness)
[![License: MIT](https://img.shields.io/badge/license-MIT-181640.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%E2%89%A518-339933)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

[English](README.md) · [हिन्दी](README.hi.md)

</div>

```
plan → test → implement → review → verify → remember → improve
```

> In the Mahabharata, Krishna did not fight the war. He was Arjuna's **saarthi** — the charioteer who
> read the battlefield, warned of danger and kept the chariot on course. The model is the warrior.
> Saarthi is the charioteer.

---

## Why Saarthi

Coding agents are capable but forgetful. Every session they re-learn your conventions, skip tests when
rushed, occasionally run something destructive, and burn tokens on context they don't need. Writing the
same instructions into every prompt doesn't scale.

Saarthi packages a senior engineering workflow as files your agent already understands — and enforces
the parts that matter with hooks:

| | |
|---|---|
| 🧭 **Plan before code** | `planner` and `architect` agents, `/plan`, `/multi-plan` |
| 🧪 **Test-driven by default** | `tdd-guide` agent, `tdd-workflow` skill, `/tdd`, a stop-hook that asks for verification |
| 🔍 **Fresh-context review** | `code-reviewer`, `security-reviewer` and 12 language reviewers; `/multi-review` asks Codex/Gemini for a second opinion |
| 🧠 **Memory that compounds** | Session summaries, resume, and *instincts* — corrections that gain confidence each time they repeat |
| 🛡️ **Guardrails** | Hooks block `rm -rf /`, force-pushes to `main`, `curl \| sh`, secrets in files, edits to `.env` and lockfiles |
| 🔐 **Saarthi Shield** | Scans your agent config for leaked keys, risky permissions, unpinned MCP servers and prompt injection (SARIF for GitHub code scanning) |
| 💸 **Cost & context control** | `saarthi budget` per harness, `saarthi cost` from real transcripts, pre-compact snapshots |
| 🌐 **One source, many harnesses** | Claude Code, Codex, Cursor, OpenCode, Gemini CLI, Copilot, Windsurf, Kiro, Qwen Code, Antigravity, Zed |

## What's inside

| Component | Count | Highlights |
|---|---|---|
| Agents | <!--count:agents-->68<!--/count--> | planner, architect, tdd-guide, code-reviewer, security-reviewer, verifier, debugger, payments-integrator, mcp-server-builder, rag-engineer, cross-model-reviewer, 12 language reviewers |
| Skills | <!--count:skills-->149<!--/count--> | TDD, verification loop, security, API/DB design, frontend, DevOps, **AI integrations** (Claude, OpenAI, Gemini, Azure OpenAI, Bedrock, Ollama, Groq, Sarvam, Vercel AI SDK, LangGraph, CrewAI, LlamaIndex, vector DBs, voice agents), **payments & India fintech** (Razorpay/Stripe/PhonePe, UPI AutoPay, GST, ledgers), content and business |
| Commands | <!--count:commands-->84<!--/count--> | `/plan` `/tdd` `/code-review` `/verify` `/ship` `/build-fix` `/multi-review` `/save-session` `/resume-session` `/context-budget` `/security-scan` `/pay-integrate` `/mcp-new` … |
| Hooks | <!--count:hooks-->13<!--/count--> | guard-bash, secret-guard, protect-files, mcp-guard, format-on-edit, debug-leftovers, typecheck-nudge, session-start, session-end, learn-instincts, pre-compact, context-guard, notify |
| Rules | <!--count:rules-->21<!--/count--> in <!--count:rule-packs-->16<!--/count--> packs | Short always-on standards: `common` plus TypeScript, Python, Go, Rust, Java/Kotlin, C#, PHP, Ruby, Swift, NestJS, frontend, backend, DevOps, AI, payments |
| MCP servers | <!--count:mcp-servers-->13<!--/count--> | `chrome-devtools` by default; opt-in GitHub, Context7, Playwright, Postgres, Sentry, Linear, Supabase, Razorpay, Stripe, Vercel… |
| Harnesses | <!--count:harnesses-->11<!--/count--> | Native adapters with documented capability limits |

Skills are the main workflow surface and load **on demand** — only their one-line descriptions sit in
context until a task matches. Commands are thin entry points that delegate to agents and skills.

## Quick start

### Guided setup (any harness)

```bash
npx saarthi-harness setup
```

Detects which harnesses you use (`.claude/`, `.cursor/`, `AGENTS.md`, …) and your stack (`package.json`,
`pyproject.toml`, `go.mod`, NestJS, Razorpay/Stripe, LLM SDKs…), then installs the matching profile and packs.

### Claude Code plugin

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

On older Claude Code versions use two steps: `/plugin marketplace add karthikrshet/saarthi`, then `/plugin install saarthi@saarthi`.

The plugin ships agents, skills, commands, hooks and the default MCP server. Rules are not part of the
plugin format — add them with `npx saarthi-harness install --only rules`.

### Codex plugin

```bash
codex plugin marketplace add karthikrshet/saarthi
codex plugin add saarthi@saarthi
```

### Project installer (every harness)

```bash
npx saarthi-harness install --profile standard --pack typescript,nestjs,payments --target claude,cursor,codex
```

> **Pick one install method per harness.** Installing the Claude plugin *and* the project installer for
> Claude Code loads everything twice. `saarthi doctor` warns when it detects this.

## Profiles and packs

| Profile | What you get | Use when |
|---|---|---|
| `minimal` | Core agents/skills, safety hooks, session memory | You want guardrails with the smallest context cost |
| `standard` | The full loop: planning, TDD, review, verify, security, memory, context hooks, `chrome-devtools` MCP | **Recommended default** |
| `full` | Every component and rule pack | Exploring, or large polyglot repos |
| `research` | Research, writing, product and business workflows | Non-coding sessions |

Add packs for your stack: `typescript` `python` `golang` `rust` `java` `csharp` `php` `ruby` `swift` `nestjs`
`frontend` `backend` `database` `mobile` `devops` `data-ml` `ai-agents` `payments` `content` `business` `i18n`,
plus `mcp-github` `mcp-context7` `mcp-playwright` `mcp-postgres` `mcp-sentry` `mcp-linear` `mcp-supabase`
`mcp-razorpay` `mcp-stripe` `mcp-vercel` `mcp-thinking` `mcp-memory`. Browse everything with `saarthi catalog`.

## CLI

```text
saarthi setup                         guided install
saarthi install --profile <p> --pack a,b --target a,b [--scope user] [--only skills,agents] [--dry-run]
saarthi list-installed [--files]      what Saarthi installed here
saarthi doctor [--verbose]            missing/modified files, duplicate installs, versions
saarthi repair [--force]              restore and update to the current version
saarthi uninstall [--purge]           remove everything Saarthi installed — your edits are kept

saarthi scan [path] [--sarif] [--fail-on high]   Saarthi Shield
saarthi budget [--harness claude]                per-turn context cost per harness
saarthi cost [--since 7d] [--by day|model|project]   tokens and $ from Claude Code transcripts

saarthi memory list|add|forget|prune|promote|sessions|export|import
saarthi catalog [query] [--kind skills] [--tag security]
saarthi new <agent|skill|command|rule> <name>
saarthi validate                                 lint the catalog
saarthi eval                                     skill-trigger evals + description-collision report
```

`srt` is a short alias for `saarthi`.

### Safe by construction

- **Owned, tracked writes.** Every file is recorded with a SHA-256 in `.saarthi/installed.json`. Shared files
  (`CLAUDE.md`, `AGENTS.md`, `settings.json`, `.mcp.json`) are changed only inside managed blocks or owned keys.
- **Your edits win.** Files you modified are skipped on `repair` and kept on `uninstall` unless you pass `--force`.
- **Clean uninstall.** Removing Saarthi restores shared files to exactly what you had (covered by tests for all 11 harnesses).
- **Zero dependencies.** Node 18+ only — nothing to audit but this repo.

## Saarthi Shield

```bash
saarthi scan --sarif shield.sarif --fail-on high
```

| Category | Examples |
|---|---|
| Secrets | Anthropic/OpenAI/GitHub/AWS/Slack/Stripe/Razorpay keys, private keys, generic credentials (always redacted in output) |
| Permissions | `Bash(*)`, `bypassPermissions`, filesystem-wide writes, unscoped WebFetch, no `.env` deny rule |
| MCP | Unpinned `npx` packages, plaintext HTTP remotes, inline secrets in `env`, too many servers |
| Hooks | Remote scripts piped to a shell, base64-decoded payloads, destructive deletes, scripts run from temp dirs |
| Prompt injection | Override phrases, concealment instructions, hidden zero-width/bidi Unicode, instructions in HTML comments, exfiltration patterns |

Each finding has a rule ID (`SRT-…`), severity and location, and the run gets an A–F grade. Upload the
SARIF file to GitHub code scanning to see findings inline on pull requests.

## Memory and continuous learning

- **Session summaries** — the `session-end` hook writes goal, files touched, commands run, where it ended and
  token usage to `.saarthi/memory/sessions/`. `session-start` loads the latest one next time.
- **Instincts** — when you correct the agent ("always use pnpm", "no, use zod for validation") the
  `learn-instincts` hook records it with confidence 0.4. Each repeat adds 0.15. Instincts at ≥ 0.5 are
  injected at session start; `saarthi memory promote` turns strong ones into a project skill.
- **Compaction safety** — `pre-compact` snapshots git state and the task list before context is compacted.

Memory is local to the project and git-ignored by default.

## AI integrations

| Area | Skills |
|---|---|
| Providers | `anthropic-claude-api`, `openai-api`, `openai-agents-sdk`, `gemini-api`, `azure-openai`, `aws-bedrock`, `local-llms-ollama`, `groq-fast-inference`, `sarvam-indic-ai` |
| Frameworks | `claude-agent-sdk`, `vercel-ai-sdk`, `langchain-langgraph`, `crewai-autogen`, `llamaindex` |
| Retrieval | `rag-pipelines`, `vector-databases`, `embeddings` |
| Quality & ops | `agent-evals`, `llm-observability`, `model-routing`, `prompt-caching`, `structured-outputs`, `fine-tuning` |
| Safety | `prompt-injection-defense`, `ai-safety-guardrails`, `agent-security` |
| Build | `mcp-server-development`, `tool-design-for-agents`, `agent-loop-design`, `voice-agents`, `multimodal-inputs` |
| Cross-model | `/multi-review`, `/multi-plan`, `/multi-execute` call the Codex, Gemini or Claude CLIs non-interactively and reconcile their findings |

## Harness support

| Harness | Agents | Skills | Commands | Rules | Hooks | MCP |
|---|---|---|---|---|---|---|
| Claude Code | ✅ native | ✅ native | ✅ native | ✅ `CLAUDE.md` imports | ✅ native | ✅ `.mcp.json` |
| Codex | 🟡 indexed in `AGENTS.md` | ✅ native | ✅ prompts | ✅ `AGENTS.md` | ❌ | ✅ `config.toml` |
| Cursor | 🟡 agent-requested rules | 🟡 agent-requested rules | ✅ native | ✅ `.mdc` | 🟡 shell + edit hooks | ✅ |
| OpenCode | ✅ subagents | ✅ native | ✅ native | ✅ `AGENTS.md` | ❌ | ✅ |
| Gemini CLI | 🟡 context files | 🟡 context files | ✅ `.toml` | ✅ `GEMINI.md` | ❌ | ✅ |
| GitHub Copilot | ✅ custom agents | 🟡 | ✅ prompt files | ✅ instructions | ❌ | ✅ `.vscode/mcp.json` |
| Windsurf | 🟡 model-decision rules | 🟡 | ✅ workflows | ✅ | ❌ | global only |
| Kiro | 🟡 manual steering | 🟡 | 🟡 | ✅ steering | ❌ | ✅ |
| Qwen Code | ✅ | 🟡 | ✅ `.toml` | ✅ `QWEN.md` | ❌ | ✅ |
| Antigravity | 🟡 rules | ✅ | ✅ workflows | ✅ | ❌ | global only |
| Zed | 🟡 index | 🟡 index | ❌ | ✅ `.rules` | ❌ | settings |

The installer prints these limits for the targets you choose.

## Configuration

Optional `.saarthi/config.json` in your project:

```json
{
  "disabledHooks": ["format-on-edit"],
  "blockedCommands": ["prisma migrate reset", "rails db:drop"],
  "protectedPaths": ["^migrations/applied/"],
  "deniedMcpServers": ["some-server"],
  "contextWarnTokens": 120000
}
```

Environment switches: `SAARTHI_DISABLE_<HOOK_ID>=1` (e.g. `SAARTHI_DISABLE_GUARD_BASH=1`),
`SAARTHI_NOTIFY=1` for desktop notifications, `SAARTHI_PRICES=prices.json` to override cost estimates.

## Repository layout

```text
agents/            specialist subagents (Markdown + frontmatter)
skills/<name>/     SKILL.md (+ optional references)
commands/          slash-command entry points
rules/<pack>/      short always-on standards
hooks/             registry.json (source), hooks.json (generated for plugins), scripts/*.cjs
mcp-configs/       default + opt-in MCP servers
manifests/         install profiles and packs
schemas/           tag registry
evals/             skill-trigger eval cases
src/               zero-dependency CLI: catalog, install engine, 11 harness adapters, shield, memory
.claude-plugin/    Claude Code plugin + marketplace (generated)
.codex-plugin/     Codex plugin (generated)   ·   .agents/plugins/  Codex marketplace (generated)
docs/              guides
tests/             node:test suite (installs into every harness, hooks, shield, memory, cost)
```

The repository root is the single source of truth; adapters and plugin manifests are generated from it.

## Contributing

New skills and agents are very welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). The short version:

```bash
npx saarthi-harness new skill my-skill   # or: node bin/saarthi.js new skill my-skill
npm run validate && npm run eval && npm test
```

## FAQ

**Will it overwrite my `CLAUDE.md` or settings?** No. It edits only a marked block / owned keys and removes them cleanly on uninstall.

**Does it send data anywhere?** No. Saarthi has no telemetry and makes no network calls. MCP servers you enable are separate tools.

**How much context does it use?** Run `saarthi budget`. With the `standard` profile on Claude Code, the always-on part is a few thousand tokens; skill bodies load only when used.

**Is this a fork of ECC?** No — it's an independent implementation (different code, content and design), inspired by the idea that harness engineering matters. See [Acknowledgements](#acknowledgements).

## Acknowledgements

Inspired by [ECC](https://github.com/affaan-m/ECC) by Affaan Mustafa, which showed how much an agent harness can
improve day-to-day results. Saarthi is written from scratch with its own engine, content and focus areas
(installer safety, multi-harness adapters, payments/India fintech, AI integrations, cross-model review).

## License

[MIT](LICENSE) © [Karthik Rajesh Shet](https://karthikshet.com)
