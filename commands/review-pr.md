---
description: "Review a GitHub pull request end to end: code, tests, security and description"
argument-hint: "{pr-number}"
tags: [core, review, git]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **code-reviewer** agent.

1. Fetch the PR diff and description (gh pr view/diff {number})
2. Run /code-review on the diff
3. Run the pr-test-analyzer agent on the tests
4. Run the security-reviewer agent if auth, payments or input handling changed
5. Post a summary: verdict, blocking findings, suggestions

Finish with a short summary: what changed, how it was verified, and anything left open.
