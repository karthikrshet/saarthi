---
name: linux-shell-scripting
description: "Robust shell scripts: strict mode, quoting, traps, idempotency and shellcheck."
tags: [devops]
---

# Linux Shell Scripting

## When to use

- Automation scripts

## Procedure

1. Start with set -euo pipefail
2. Quote variables
3. Use trap for cleanup
4. Make scripts idempotent
5. Run shellcheck

## Checklist

- [ ] shellcheck clean

## Anti-patterns

- Parsing ls output
- Unquoted variables
