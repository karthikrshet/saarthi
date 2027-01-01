---
name: change-impact-analysis
description: "Assess the blast radius of a change before making it: callers, data, APIs, jobs, configs and tests affected."
tags: [quality, review]
---

# Change Impact Analysis

## When to use

- Refactors, schema changes, API changes, dependency upgrades

## Procedure

1. Find all references and dynamic usages
2. List affected endpoints, jobs, migrations and consumers
3. Check feature flags and config
4. Identify tests that cover the area
5. Write the impact summary into the plan

## Checklist

- [ ] External consumers identified
- [ ] Rollback path known

## Anti-patterns

- Assuming grep finds every usage of reflective or string-based calls
