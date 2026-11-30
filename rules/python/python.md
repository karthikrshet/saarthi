---
name: python
description: Python standards
globs: "**/*.py"
---

# Python

- Type-hint public functions; keep mypy/pyright clean.
- Use `ruff` for lint and format; follow PEP 8 naming.
- Specific exceptions only; never bare `except:`.
- No mutable default arguments; use `pathlib` and context managers.
- Manage dependencies with `uv`/`poetry` and `pyproject.toml`.
- Tests with `pytest`; fixtures over setup/teardown classes.
