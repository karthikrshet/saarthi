<div align="center">

<img src="assets/logo.png" width="120" alt="Saarthi logo — a chariot wheel" />

# Saarthi

**The charioteer for your coding agents.**

Agents, skills, slash commands, hooks, rules, memory, a security shield and cost tracking —
installed once, enforced every session, across <!--count:harnesses-->20<!--/count--> AI coding harnesses.

[![CI](https://github.com/karthikrshet/saarthi/actions/workflows/ci.yml/badge.svg)](https://github.com/karthikrshet/saarthi/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/karthikrshet/saarthi?color=ff9933)](https://github.com/karthikrshet/saarthi/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-181640.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%E2%89%A518-339933)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

English · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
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
| **Plan before code** | `planner` and `architect` agents, `/plan`, `/multi-plan` |
| **Test-driven by default** | `tdd-guide` agent, `tdd-workflow` skill, `/tdd`, a stop-hook that asks for verification |
| **Fresh-context review** | `code-reviewer`, `security-reviewer` and 19 language and framework reviewers; `/multi-review` asks Codex/Gemini for a second opinion |
| **Memory that compounds** | Session summaries, resume, and *instincts* — corrections that gain confidence each time they repeat |
| **Guardrails** | Hooks block `rm -rf /`, force-pushes to `main`, `curl \| sh`, secrets in files, edits to `.env` and lockfiles |
| **Saarthi Shield** | Scans your agent config for leaked keys, risky permissions, unpinned MCP servers and prompt injection (SARIF for GitHub code scanning) |
| **Cost & context control** | `saarthi budget` per harness, `saarthi cost` from real transcripts, pre-compact snapshots |
| **One source, many harnesses** | Claude Code, Codex, Cursor, OpenCode, Gemini CLI, Copilot, Windsurf, Kiro, Qwen Code, Antigravity, Zed, Kimi, Trae, CodeBuddy, Qoder, Grok, Hermes, Pi, OpenClaw, AdaL |
| **Cross-model review** | `/multi-review` and the Python `saarthi-llm review` send one diff to Claude, OpenAI, Gemini and Ollama in parallel and merge the findings |
| **Local dashboard** | `python saarthi_dashboard.py` — memory, instincts, sessions and token usage in your browser |

## What's inside

| Component | Count | Highlights |
|---|---|---|
| Agents | <!--count:agents-->81<!--/count--> | planner, architect, tdd-guide, code-reviewer, security-reviewer, verifier, debugger, payments-integrator, mcp-server-builder, rag-engineer, cross-model-reviewer, code-simplifier, silent-failure-hunter, 19 language and framework reviewers |
| Skills | <!--count:skills-->174<!--/count--> | TDD, verification loop, security, API/DB design, frontend, DevOps, **AI integrations** (Claude, OpenAI, Gemini, Azure OpenAI, Bedrock, Ollama, Groq, Sarvam, Vercel AI SDK, LangGraph, CrewAI, LlamaIndex, vector DBs, voice agents), **payments & India fintech** (Razorpay/Stripe/PhonePe, UPI AutoPay, GST, ledgers), content and business |
| Commands | <!--count:commands-->102<!--/count--> | `/plan` `/tdd` `/code-review` `/verify` `/ship` `/build-fix` `/multi-review` `/save-session` `/resume-session` `/context-budget` `/security-scan` `/pay-integrate` `/mcp-new` … |
| Hooks | <!--count:hooks-->17<!--/count--> | guard-bash, secret-guard, protect-files, mcp-guard, config-protection, dev-server-guard, format-on-edit, debug-leftovers, typecheck-nudge, session-start, session-end, learn-instincts, skill-tracker, pre-compact, context-guard, notify, push-review-gate (opt-in) |
| Rules | <!--count:rules-->26<!--/count--> in <!--count:rule-packs-->21<!--/count--> packs | Short always-on standards: `common` plus TypeScript, Python, Go, Rust, Java/Kotlin, C#, PHP, Ruby, Swift, NestJS, frontend, backend, DevOps, AI, payments |
| MCP servers | <!--count:mcp-servers-->13<!--/count--> | `chrome-devtools` by default; opt-in GitHub, Context7, Playwright, Postgres, Sentry, Linear, Supabase, Razorpay, Stripe, Vercel… |
| Context modes | <!--count:contexts-->7<!--/count--> | `/mode dev` `review` `research` `debug` `incident` `teach` `ship` |
| Workflow playbooks | <!--count:workflows-->9<!--/count--> | `/workflow feature` `bugfix` `refactor` `release` `security-audit` `payment-integration` `llm-feature` … |
| Harnesses | <!--count:harnesses-->20<!--/count--> | Native adapters with documented capability limits |
| Integrations | 6 | GitHub Action, pre-commit, Husky, Docker, Python LLM client, dashboard |

Skills are the main workflow surface and load **on demand** — only their one-line descriptions sit in
context until a task matches. Commands are thin entry points that delegate to agents and skills.

## Quick start

### Guided setup (any harness)

```bash
npx github:karthikrshet/saarthi setup
```

Detects which harnesses you use (`.claude/`, `.cursor/`, `AGENTS.md`, …) and your stack (`package.json`,
`pyproject.toml`, `go.mod`, NestJS, Razorpay/Stripe, LLM SDKs…), then installs the matching profile and packs.

### Claude Code plugin

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

On older Claude Code versions use two steps: `/plugin marketplace add karthikrshet/saarthi`, then `/plugin install saarthi@saarthi`.

The plugin ships agents, skills, commands, hooks and the default MCP server. Rules are not part of the
plugin format — add them with `npx github:karthikrshet/saarthi install --only rules`.

### Codex plugin

```bash
codex plugin marketplace add karthikrshet/saarthi
codex plugin add saarthi@saarthi
```

### Other ways

```bash
./install.sh --profile standard --target claude      # from a clone, macOS/Linux
.\install.ps1 --profile standard --target claude    # Windows PowerShell
docker run --rm -v "$PWD:/work" saarthi install       # see docker/Dockerfile
```

### Project installer (every harness)

```bash
npx github:karthikrshet/saarthi install --profile standard --pack typescript,nestjs,payments --target claude,cursor,codex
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

Add packs for your stack: `typescript` `python` `golang` `rust` `java` `csharp` `php` `ruby` `swift` `cpp` `nestjs` `react` `vue` `angular` `flutter`
`frontend` `backend` `database` `mobile` `devops` `data-ml` `ai-agents` `payments` `content` `business` `i18n` `strict` `legacy` `modes`,
plus `mcp-github` `mcp-context7` `mcp-playwright` `mcp-postgres` `mcp-sentry` `mcp-linear` `mcp-supabase`
`mcp-razorpay` `mcp-stripe` `mcp-vercel` `mcp-thinking` `mcp-memory`. Browse everything with `saarthi catalog`.

## CLI

```text
saarthi setup                         guided install
saarthi install --profile <p> --pack a,b --target a,b [--scope user] [--only skills,agents] [--dry-run]
saarthi status                        one-screen overview: install, health, budget, shield, memory
saarthi list-installed [--files]      what Saarthi installed here
saarthi doctor [--verbose]            missing/modified files, duplicate installs, versions
saarthi repair [--force]              restore and update to the current version
saarthi uninstall [--purge]           remove everything Saarthi installed — your edits are kept

saarthi scan [path] [--sarif] [--fail-on high]   Saarthi Shield
saarthi budget [--harness claude]                per-turn context cost per harness
saarthi cost [--since 7d] [--by day|model|project]   tokens and $ from Claude Code transcripts

saarthi hooks list | enable <id> | disable <id> | profile <minimal|standard|strict>
saarthi skills stats [--days 30]                 which installed skills are actually used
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
- **Clean uninstall.** Removing Saarthi restores shared files to exactly what you had (covered by tests for every harness).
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

## Context modes and workflow playbooks

```text
/mode review            switch the session into review mode (no edits, findings by severity)
/workflow feature       run the feature playbook: /plan → /tdd → /code-review → /multi-review → /verify → /docs → /ship
```

Modes live in `contexts/`, playbooks in `workflows/`. Both install into `.saarthi/` so you can edit them per project;
`saarthi context list` and `saarthi workflow list` show what's available.

## Python: cross-model review and dashboard

```bash
pip install -e .                                   # stdlib only, Python 3.10+
git diff origin/main...HEAD | saarthi-llm review --diff - --providers anthropic,openai,gemini
python saarthi_dashboard.py --project ~/code/my-app   # http://127.0.0.1:8765
```

`saarthi-llm review` sends the same diff to each provider in parallel, merges agreeing findings and exits non-zero on
CRITICAL/HIGH — usable as a CI gate. See [src/llm/README.md](src/llm/README.md).

## Integrations

| | |
|---|---|
| GitHub Action | `uses: karthikrshet/saarthi@v1` runs Shield on PRs and uploads SARIF ([example](integrations/github-action/README.md)) |
| pre-commit | `id: saarthi-shield` in `.pre-commit-config.yaml` ([guide](integrations/pre-commit/README.md)) |
| Husky | one-line pre-commit hook ([guide](integrations/husky/README.md)) |
| Docker | `docker/Dockerfile` — run the CLI without Node |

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
| [Claude Code](.claude/README.md) | Native | Native | Native | Yes: `CLAUDE.md` imports | Native | Yes: `.mcp.json` |
| [Codex](.codex/README.md) | Partial: indexed in `AGENTS.md` | Native | Yes: prompts | Yes: `AGENTS.md` | No | Yes: `config.toml` |
| [Cursor](.cursor/README.md) | Partial: agent-requested rules | Partial: agent-requested rules | Native | Yes: `.mdc` | Partial: shell + edit hooks | Yes |
| [OpenCode](.opencode/README.md) | Yes: subagents | Native | Native | Yes: `AGENTS.md` | No | Yes |
| [Gemini CLI](.gemini/README.md) | Partial: context files | Partial: context files | Yes: `.toml` | Yes: `GEMINI.md` | No | Yes |
| GitHub Copilot | Yes: custom agents | Partial | Yes: prompt files | Yes: instructions | No | Yes: `.vscode/mcp.json` |
| [Windsurf](.windsurf/README.md) | Partial: model-decision rules | Partial | Yes: workflows | Yes | No | global only |
| [Kiro](.kiro/README.md) | Partial: manual steering | Partial | Partial | Yes: steering | No | Yes |
| [Qwen Code](.qwen/README.md) | Yes | Partial | Yes: `.toml` | Yes: `QWEN.md` | No | Yes |
| [Antigravity](.agent/README.md) | Partial: rules | Yes | Yes: workflows | Yes | No | global only |
| [Zed](.zed/README.md) | Partial: index | Partial: index | No | Yes: `.rules` | No | settings |
| [CodeBuddy](.codebuddy/README.md) * | Yes | Yes | Yes | Yes: `CODEBUDDY.md` | No | manual |
| [Qoder](.qoder/README.md) * | Yes | Yes | Yes | Yes: `.qoder/rules` | No | manual |
| [Kimi Code](.kimi/README.md) * | Yes | Yes | Yes | Yes: `AGENTS.md` | No | manual |
| [Grok CLI](.grok/README.md) * | Yes | Yes | Yes | Yes: `GROK.md` | No | manual |
| [AdaL](.adal/README.md) * | Yes | Yes | Yes | Yes: `AGENTS.md` | No | manual |
| [Hermes Agent](.hermes/README.md) * | Partial: index | Yes | Yes | Yes: `AGENTS.md` | No | manual |
| [Pi](.pi/README.md) * | Partial: index | Yes | Yes | Yes: `AGENTS.md` | No | manual |
| [OpenClaw](.openclaw/README.md) * | Partial: index | Yes | No | Yes: `AGENTS.md` | No | manual |
| [Trae](.trae/README.md) * | Partial: index | Partial: index | No | Yes: `project_rules.md` | No | manual |

\* Best-effort: these tools' file layouts are young and change often. The installer warns, and fixes are very welcome.

Each harness folder in this repository (for example [`.kimi/`](.kimi/README.md) or [`.kiro/`](.kiro/README.md)) has a generated guide listing exactly which files Saarthi writes for that tool.

The installer prints these limits for the targets you choose.

## Hook profiles and the status line

```bash
saarthi hooks profile minimal      # only safety + memory hooks run (fast, quiet)
saarthi hooks profile standard     # default
saarthi hooks disable format-on-edit
SAARTHI_HOOK_PROFILE=minimal claude   # one-off override for a session
saarthi install --target claude --statusline
```

The status line shows `model · project (branch) · ctx 48k · $1.20 · 6 instincts` and is never installed over a
status line you already have.

## Configuration

Optional `.saarthi/config.json` in your project:

```json
{
  "hookProfile": "standard",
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
contexts/          context modes (/mode)            workflows/   playbooks (/workflow)
legacy-command-shims/  aliases for renamed commands (--pack legacy)
scaffolds/         templates for `saarthi new` and starter project files
config/            default settings (schema in schemas/config.schema.json)
integrations/      GitHub Action, pre-commit, Husky guides   ·   action.yml, .pre-commit-hooks.yaml
src/llm/           Python: provider-neutral LLM client, cross-model review, dashboard (pyproject.toml)
skills/<name>/     SKILL.md (+ optional references)
commands/          slash-command entry points
rules/<pack>/      short always-on standards
hooks/             registry.json (source), hooks.json (generated for plugins), scripts/*.cjs
mcp-configs/       default + opt-in MCP servers
manifests/         install profiles and packs
schemas/           tag registry
evals/             skill-trigger eval cases
src/               zero-dependency CLI: catalog, install engine, harness adapters, shield, memory
.claude-plugin/    Claude Code plugin + marketplace (generated)
.codex-plugin/     Codex plugin (generated)   ·   .agents/plugins/  Codex marketplace (generated)
docs/              guides + generated catalog   ·   the-shortform/longform/security-guide.md at the root
plugins/           how the generated plugin packages fit together
tests/             node:test suite (every harness, hooks, shield, memory, cost) + tests/python
```

The repository root is the single source of truth; adapters and plugin manifests are generated from it.

## Docs

[Shortform guide](the-shortform-guide.md) · [Longform guide](the-longform-guide.md) · [Security guide](the-security-guide.md) ·
[Commands quick reference](COMMANDS-QUICK-REF.md) · [Full catalog](docs/catalog.md) · [Troubleshooting](TROUBLESHOOTING.md) ·
[Getting started](docs/getting-started.md) · [Memory](docs/guide-memory.md) · [Authoring](docs/guide-authoring.md) · [Architecture](docs/architecture.md) · [Soul](SOUL.md)

## Roadmap

- **saarthi-core** — a native control plane (session orchestration, live budget and policy enforcement across harnesses).
- Hosted Shield for teams, with org-wide policy.
- Plugin manifests for Antigravity, Qoder and Grok once their formats stabilise.
- More Indian-language and fintech skills — contributions welcome.

## Star history

[![Star history](https://api.star-history.com/svg?repos=karthikrshet/saarthi&type=Date)](https://star-history.com/#karthikrshet/saarthi&Date)

## Contributing

New skills and agents are very welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). The short version:

```bash
npx github:karthikrshet/saarthi new skill my-skill   # or: node bin/saarthi.js new skill my-skill
npm run check && npm run lint
```

New here? These issues are small and say exactly what to change: [good first issues](https://github.com/karthikrshet/saarthi/labels/good%20first%20issue). Larger ones are under [help wanted](https://github.com/karthikrshet/saarthi/labels/help%20wanted). Write a comment on the issue before you start.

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
