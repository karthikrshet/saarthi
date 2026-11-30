---
description: Generate changelog entries from commits since the last tag
argument-hint: "[task]"
tags: [git, docs]
---

Target: $ARGUMENTS

Follow the **changelog-release** skill.

1. Collect commits since last tag
2. Group by type
3. Write user-facing entries
4. Suggest the semver bump

Finish with a short summary: what changed, how it was verified, and anything left open.
