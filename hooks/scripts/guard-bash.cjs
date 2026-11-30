#!/usr/bin/env node
// PreToolUse(Bash): blocks destructive or risky shell commands before they run.
const { readInput, commandOf, block, allow, disabled, config } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'guard-bash')) allow();
const cmd = commandOf(input);
if (!cmd) allow();

const RULES = [
  [/\brm\s+-[a-z]*r[a-z]*f?[a-z]*\s+(\/|~|\$HOME|\/\*|\.\s*$|\*)(\s|$)/i, 'Recursive delete of root, home or the whole working tree.'],
  [
    /\bgit\s+push\b[^\n]*(--force|-f)(\s|$)(?![^\n]*--force-with-lease)[^\n]*\b(main|master|production|prod)\b/,
    'Force-push to a protected branch. Use a feature branch or --force-with-lease.',
  ],
  [/\bgit\s+reset\s+--hard\s+(origin\/)?(main|master)\b/, 'Hard reset of main discards work. Stash or branch first.'],
  [/\bgit\s+(commit|push)\b[^\n]*--no-verify/, 'Skipping git hooks with --no-verify. Fix the failing check instead.'],
  [/\bgit\s+clean\s+-[a-z]*f[a-z]*d/, 'git clean -fd deletes untracked files permanently.'],
  [/(curl|wget)[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b/, 'Piping a remote script into a shell. Download, read, then run it.'],
  [/\b(mkfs|dd\s+if=.*of=\/dev\/|:\(\)\s*\{\s*:\|:&\s*\};:)/, 'Disk-destroying or fork-bomb command.'],
  [/\bchmod\s+(-R\s+)?777\b/, 'chmod 777 makes files world-writable.'],
  [/\b(DROP\s+(DATABASE|TABLE)|TRUNCATE\s+TABLE)\b/i, 'Destructive SQL. Run it yourself after a backup if you really mean it.'],
  [/\b(npm|yarn|pnpm)\s+publish\b/, 'Publishing a package should be a deliberate human step.'],
  [/\bterraform\s+(apply|destroy)\b(?![^\n]*-target)/, 'Unscoped terraform apply/destroy. Plan first and get approval.'],
  [/\bkubectl\s+delete\s+(ns|namespace|--all)/, 'Deleting Kubernetes namespaces/all resources.'],
  [
    /(cat|less|head|tail|type)\s+[^\n]*\.env(\.|\s|$)(?!example)/,
    'Reading .env files exposes secrets to the model context. Use .env.example.',
  ],
];
const extra = (config(input).blockedCommands || []).map((p) => [new RegExp(p), `Blocked by project config: ${p}`]);
for (const [re, why] of [...RULES, ...extra]) {
  if (re.test(cmd))
    block(`Blocked: ${why}\nCommand: ${cmd.slice(0, 200)}\n(Disable with SAARTHI_DISABLE_GUARD_BASH=1 if this is intentional.)`);
}
allow();
