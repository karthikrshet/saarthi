# Integrations

| Integration | Where | What it does |
|---|---|---|
| GitHub Action | [`action.yml`](../action.yml) · [example](github-action/README.md) | Runs Saarthi Shield on every PR and uploads SARIF to code scanning |
| pre-commit | [`.pre-commit-hooks.yaml`](../.pre-commit-hooks.yaml) · [guide](pre-commit/README.md) | Blocks commits that add unsafe agent config |
| Husky | [husky/](husky/README.md) | Same check for JavaScript projects using Husky |
| Docker | [`docker/Dockerfile`](../docker/Dockerfile) | Run the CLI without installing Node |
| Python | [`src/llm`](../src/llm/README.md) | Provider-neutral LLM client and cross-model review CLI |
| Dashboard | [`saarthi_dashboard.py`](../saarthi_dashboard.py) | Local web view of memory, instincts, usage and install state |
