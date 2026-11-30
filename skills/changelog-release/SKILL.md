---
name: changelog-release
description: "Prepare releases: semantic version bump, changelog from commits, tags and release notes."
tags: [git, docs]
---

# Changelog Release

## When to use

- Cutting a release

## Procedure

1. Collect commits since last tag
2. Group by type (feat, fix, perf, breaking)
3. Choose the semver bump
4. Update CHANGELOG and version
5. Tag and draft release notes with upgrade steps

## Checklist

- [ ] Breaking changes highlighted
- [ ] Migration notes present

## Anti-patterns

- Releasing from a dirty tree
- Changelogs that just list commit hashes
