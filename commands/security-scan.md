---
description: Run a security review plus Saarthi Shield on the project and agent config
argument-hint: "[task]"
tags: [core, security]
allowed-tools: "Bash(saarthi scan:*), Bash(npx github:karthikrshet/saarthi scan:*), Bash(npm audit:*), Read, Grep, Glob"
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **security-reviewer** agent and follow the **security-review** skill.

1. Run `npx github:karthikrshet/saarthi scan` (or `saarthi scan`) and summarise findings
2. Run the ecosystem dependency audit
3. Review changed security-sensitive code
4. Fix critical issues or list them with owners

Finish with a short summary: what changed, how it was verified, and anything left open.
