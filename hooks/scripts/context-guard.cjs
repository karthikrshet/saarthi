#!/usr/bin/env node
// UserPromptSubmit: warns when the session transcript is getting large so the agent can save state and compact.
const fs = require('node:fs');
const { readInput, addContext, disabled, config } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'context-guard') || !input.transcript_path) process.exit(0);
let size = 0;
try {
  size = fs.statSync(input.transcript_path).size;
} catch {
  process.exit(0);
}
const approxTokens = Math.round(size / 4 / 2.5); // transcripts include JSON overhead
const limit = config(input).contextWarnTokens || 120000;
if (approxTokens > limit) {
  addContext(
    `<saarthi-context-guard>Context is large (~${Math.round(approxTokens / 1000)}k tokens). Before starting new work: save state with /save-session, then suggest /compact to the user. Prefer subagents for broad searches.</saarthi-context-guard>`,
  );
}
process.exit(0);
