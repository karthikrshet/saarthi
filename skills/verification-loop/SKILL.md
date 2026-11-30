---
name: verification-loop
description: "Verify work before declaring done: run type check, lint, tests and build, exercise the feature, and compare against the acceptance criteria."
tags: [core, quality, testing]
---

# Verification Loop

## When to use

- End of every task
- Before committing or opening a PR
- After resolving merge conflicts

## Procedure

1. List acceptance criteria from the request
2. Run type check and lint
3. Run unit then integration tests
4. Run the build
5. Exercise the change directly (CLI, curl, browser)
6. Review the diff for debug code and unrelated edits
7. Report evidence per criterion

## Example

```bash
npm run typecheck && npm run lint && npm test && npm run build
git diff --stat origin/main...HEAD
```

## Checklist

- [ ] Every criterion has evidence
- [ ] Diff contains only intended changes
- [ ] Logs show no new warnings

## Anti-patterns

- Saying "should work" without running anything
- Only running the one test you wrote
- Ignoring flaky failures
