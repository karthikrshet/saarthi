#!/usr/bin/env node
// PreToolUse(Bash), strict profile: the first `git push` in a session is paused until a review has run.
const fs = require('node:fs');
const path = require('node:path');
const { readInput, commandOf, block, allow, disabled, stateDir } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'push-review-gate')) allow();
const cmd = commandOf(input);
if (!/\bgit\s+push\b/.test(cmd)) allow();
let reviewed = false;
try {
  const tail = fs.readFileSync(input.transcript_path, 'utf8').slice(-400000);
  reviewed = /code-reviewer|security-reviewer|\/code-review|\/review-pr|saarthi-llm review|multi-review/.test(tail);
} catch {}
if (reviewed) allow();
const marker = path.join(stateDir(input, 'cache'), `push-gate-${(input.session_id || 'x').replace(/[^\w-]/g, '')}`);
if (fs.existsSync(marker)) allow();
fs.writeFileSync(marker, new Date().toISOString());
block('No review has run in this session. Run /code-review (or explain why it is not needed) before pushing. Pushing again will proceed.');
