---
name: notebook-hygiene
description: "Keep notebooks reproducible and reviewable: restart-and-run-all, extracted functions, pinned envs and clean outputs."
tags: [data-ml]
---

# Notebook Hygiene

## When to use

- Jupyter notebooks

## Procedure

1. Restart and run all before sharing
2. Move reusable code into modules
3. Pin environments
4. Strip large outputs before commit (nbstripout)
5. Parameterise with papermill

## Checklist

- [ ] Runs top to bottom

## Anti-patterns

- Hidden state from out-of-order cells
