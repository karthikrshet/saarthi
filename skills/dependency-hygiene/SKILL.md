---
name: dependency-hygiene
description: "Keep dependencies healthy: audit, pin, upgrade in batches, check licences and avoid supply-chain traps."
tags: [security, quality]
---

# Dependency Hygiene

## When to use

- Monthly maintenance
- Before releases
- After an advisory

## Procedure

1. Run npm audit / pip-audit / govulncheck / cargo audit
2. Upgrade patch and minor in one batch, majors one at a time
3. Read changelogs for majors
4. Run full tests
5. Check licences

## Checklist

- [ ] Lockfile committed
- [ ] No unmaintained critical deps

## Anti-patterns

- Blanket major upgrades
- Installing packages with similar names without checking
