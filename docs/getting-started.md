# Getting started

## 1. Install

```bash
cd your-project
npx github:karthikrshet/saarthi setup
```

Setup detects your harnesses and stack and proposes a profile. Non-interactive:

```bash
npx github:karthikrshet/saarthi install --profile standard --pack typescript,payments --target claude
```

## 2. Check the install

```bash
npx github:karthikrshet/saarthi status     # one-screen overview
npx github:karthikrshet/saarthi doctor     # files present, no duplicate installs
npx github:karthikrshet/saarthi scan       # Saarthi Shield grade for your agent config
npx github:karthikrshet/saarthi budget     # per-turn context cost per harness
```

## 3. Use the loop

In Claude Code (or any harness with commands):

```text
/plan add UPI AutoPay mandates to subscriptions
/tdd phase 1 of the plan
/code-review
/verify
/ship
```

Stopping mid-task? `/save-session`. Next morning: `/resume-session`.

## 4. Keep it healthy

- `saarthi repair` after upgrading the package.
- `saarthi memory list` monthly; `saarthi memory prune` and `promote`.
- `saarthi cost --since 30d --by model` to watch spend.

## Uninstall

```bash
npx github:karthikrshet/saarthi uninstall          # keeps files you edited and your memory
npx github:karthikrshet/saarthi uninstall --purge  # also deletes .saarthi/
```
