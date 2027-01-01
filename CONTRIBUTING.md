# Contributing to Saarthi

Thanks for helping! Saarthi grows through well-written skills, agents and adapters.

## Setup

```bash
git clone https://github.com/karthikrshet/saarthi && cd saarthi
node --version   # 18 or newer; no npm install needed (zero dependencies)
npm test
```

## Adding a component

| Kind | Command | Guide |
|---|---|---|
| Skill | `node bin/saarthi.js new skill <name>` | [docs/guide-authoring.md](docs/guide-authoring.md#skills) |
| Agent | `node bin/saarthi.js new agent <name>` | [docs/guide-authoring.md](docs/guide-authoring.md#agents) |
| Command | `node bin/saarthi.js new command <name>` | [docs/guide-authoring.md](docs/guide-authoring.md#commands) |
| Rule | `node bin/saarthi.js new rule <name> --pack <pack>` | [docs/guide-authoring.md](docs/guide-authoring.md#rules) |
| Hook | add a script in `hooks/scripts/*.cjs` + an entry in `hooks/registry.json` + tests in `tests/hooks.test.js` | [docs/architecture.md](docs/architecture.md) |
| Harness adapter | add an entry to `src/targets/index.js` | [docs/architecture.md](docs/architecture.md) |

## Quality bar

- Content is original and specific: concrete steps, real commands, honest anti-patterns. No filler.
- New tags go in `schemas/tags.json`.
- Every skill has at least one case in `evals/skill-triggers.json`.

## Before you open a PR

```bash
npm run build:plugins && npm run build:docs && npm run build:guides && npm run readme:counts   # regenerate derived files
npm run check           # validate + trigger evals + tests + generated-file checks
npm run lint            # ESLint, Prettier, markdownlint
npm run test:py         # Python package tests (if you touched src/llm)
```

Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat(skills): add webhook-retries skill`).
One component per commit is ideal.

## Releasing (maintainers)

1. Bump the version in `VERSION`, `package.json`, `pyproject.toml`, `agent.yaml` and `src/llm/saarthi_llm/__init__.py`; run `npm install --package-lock-only` and `npm run build:plugins`.
2. Move the `Unreleased` notes in `CHANGELOG.md` under the new version heading.
3. Push to `main`. The Release workflow verifies everything, creates the `vX.Y.Z` tag and GitHub release with the npm tarball attached, and publishes to npm when the `NPM_TOKEN` secret is set.
