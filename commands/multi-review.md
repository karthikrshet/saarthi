---
description: "Cross-model review: get independent reviews of the diff from Codex, Gemini and/or Claude CLIs and reconcile them"
argument-hint: "[base-branch]"
tags: [ai-agents, review]
---

Target: $ARGUMENTS

Follow the **cross-model-review** skill.

1. Write the diff to .saarthi/cache/review.diff (git diff against the base branch)
2. Detect installed CLIs: `codex`, `gemini`, `claude`
3. For each available CLI run a non-interactive review, e.g. `codex exec "Review this diff for bugs and security issues: $(cat .saarthi/cache/review.diff)"`, `gemini -p "..."`, `claude -p "..."`
4. Save each review to .saarthi/cache/reviews/{cli}.md
5. Merge findings into one table: finding, reviewers who raised it, severity, your verdict (accept/reject + reason)
6. Fix accepted HIGH/CRITICAL findings

If no second CLI is installed but API keys are set, run `saarthi-llm review --base <base-branch>` (Python, in src/llm) instead. If neither is available, say so and fall back to the code-reviewer agent.
