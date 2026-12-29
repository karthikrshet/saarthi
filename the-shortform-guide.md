# The shortform guide

Everything you need in five minutes. For the why behind it, read [the longform guide](the-longform-guide.md).

## Install (pick one per harness)

```bash
npx github:karthikrshet/saarthi setup                                   # any harness, guided
/plugin install saarthi --marketplace karthikrshet/saarthi  # Claude Code plugin
codex plugin marketplace add karthikrshet/saarthi           # Codex
```

## The daily loop

| Step | Command | What happens |
|---|---|---|
| Plan | `/plan <goal>` | Phased plan with files, tests and a verify command per phase |
| Test | `/tdd <phase>` | Failing test first, then the minimum code |
| Review | `/code-review` | Fresh-context review, findings by severity |
| Second opinion | `/multi-review` | Codex/Gemini/Claude review the same diff |
| Verify | `/verify` | Typecheck, lint, tests, build, acceptance criteria with evidence |
| Ship | `/ship` | Commit, push a branch, open a PR |
| Pause | `/save-session` | Summary saved; `/resume-session` tomorrow |

## Ten commands worth memorising

`/plan` `/tdd` `/code-review` `/verify` `/build-fix` `/debug` `/security-scan` `/save-session` `/resume-session` `/context-budget`

Full list: [COMMANDS-QUICK-REF.md](COMMANDS-QUICK-REF.md).

## What runs automatically (hooks)

- Blocks: `rm -rf /`, force-push to main, `curl | sh`, `--no-verify`, secrets written to files, edits to `.env`/lockfiles.
- Formats each edited file with your project's formatter.
- Flags `console.log`/`debugger` left behind.
- Asks for verification before stopping if code changed.
- Saves a session summary and learns from your corrections.

## Health checks

```bash
saarthi doctor   # is everything installed correctly?
saarthi scan     # is my agent config safe? (A–F grade)
saarthi budget   # how much context am I paying for every turn?
saarthi cost     # what did my sessions cost this week?
```

## Three habits

1. Plan anything bigger than one file.
2. Never accept "should work" — run `/verify`.
3. Correct the agent once, clearly. Saarthi remembers.
