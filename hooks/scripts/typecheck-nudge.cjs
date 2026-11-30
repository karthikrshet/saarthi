#!/usr/bin/env node
// Stop: if source files changed this session and no test/typecheck command ran, remind the agent to verify.
const fs = require('node:fs');
const { readInput, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'typecheck-nudge') || input.stop_hook_active) process.exit(0);
let lines = [];
try {
  lines = fs.readFileSync(input.transcript_path, 'utf8').trim().split('\n').slice(-400);
} catch {
  process.exit(0);
}
let edited = false;
let verified = false;
for (const l of lines) {
  if (/"name":"(Write|Edit|MultiEdit)"/.test(l) && /\.(ts|tsx|js|jsx|py|go|rs|java|kt|cs|rb|php)"/.test(l)) edited = true;
  if (
    /"name":"Bash"/.test(l) &&
    /(npm (run )?test|pnpm test|yarn test|vitest|jest|pytest|go test|cargo test|mvn test|gradle test|tsc|mypy|ruff check|eslint|go vet|cargo check)/.test(
      l,
    )
  )
    verified = true;
}
if (edited && !verified) {
  process.stderr.write(
    '[Saarthi] Source files changed but no tests, type check or lint ran this session. Run the relevant checks (see /verify) before finishing, or say why they are not needed.\n',
  );
  process.exit(2);
}
process.exit(0);
