# Contributing to Saarthi

Thanks for helping! Saarthi grows through well-written skills, agents and adapters.

## Rules for a pull request

These rules are the same for everyone.

1. **Comment on the issue first,** and start when it is assigned to you. So two people do not do the same work.
2. **Star this repository first.** Pull requests are merged only after the star. The star does not decide if a change is good enough: every one is reviewed by the same rules.
3. **Please follow the author,** [karthikrshet](https://github.com/karthikrshet), to see new projects and updates. That is a request, not a condition.
4. **One subject per pull request,** with a test. Run the checks yourself before you send it.
5. **Reply to the review.** A pull request without a reply for 30 days can be closed. You can open it again.
6. **AI tools are fine,** but read and test what you send. You answer for it.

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
