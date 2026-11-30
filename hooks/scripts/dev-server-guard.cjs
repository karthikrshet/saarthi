#!/usr/bin/env node
// PreToolUse(Bash): long-running dev servers started in the foreground hang the agent. Ask for background mode instead.
const { readInput, commandOf, block, allow, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'dev-server-guard')) allow();
const cmd = commandOf(input);
if (!cmd || (input.tool_input && input.tool_input.run_in_background)) allow();
if (/(&\s*$|\bnohup\b|\btmux\b|\bscreen\b|\bpm2\b|--detach|-d\b)/.test(cmd)) allow();
const DEV =
  /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(dev|start|serve|watch)\b|\b(next|vite|nuxt|astro)\s+dev\b|\bnodemon\b|\bwebpack\s+serve\b|\bng\s+serve\b|\brails\s+s(erver)?\b|\bmanage\.py\s+runserver\b|\buvicorn\b[^\n]*--reload|\bflask\s+run\b|\bphp\s+artisan\s+serve\b|\bgo\s+run\b[^\n]*server|\bcargo\s+watch\b/;
if (DEV.test(cmd)) {
  block(
    'This looks like a long-running dev server. Run it in the background (Bash run_in_background, or append `&` and redirect output to a log file) so the session does not hang, then poll the log or the port.',
  );
}
allow();
