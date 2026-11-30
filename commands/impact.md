---
description: Analyse the blast radius of a planned change before making it
argument-hint: "{change}"
tags: [quality, review]
---

Target: $ARGUMENTS

Follow the **change-impact-analysis** skill.

1. Identify the symbols, tables or APIs changing
2. Find all usages and consumers
3. List affected tests, jobs and configs
4. Write the impact into the plan

Finish with a short summary: what changed, how it was verified, and anything left open.
