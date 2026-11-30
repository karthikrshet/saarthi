#!/usr/bin/env node
// PreCompact: snapshots the working state before the context is compacted so nothing important is lost.
const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');
const { readInput, stateDir, projectDir, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'pre-compact')) process.exit(0);
const root = projectDir(input);
let git = '';
try {
  git = execSync('git status --short && git log --oneline -5', {
    cwd: root,
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 5000,
  }).toString();
} catch {}
let todos = '';
try {
  const lines = fs.readFileSync(input.transcript_path, 'utf8').trim().split('\n').reverse();
  const t = lines.find((l) => l.includes('"TodoWrite"') || l.includes('"TaskCreate"'));
  if (t) todos = t.slice(0, 2000);
} catch {}
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
const file = path.join(stateDir(input, 'memory', 'compactions'), `${stamp}.md`);
fs.writeFileSync(
  file,
  `# Pre-compact snapshot ${stamp}\n\ntrigger: ${input.trigger || 'auto'}\n\n## git\n\`\`\`\n${git}\`\`\`\n\n## last task list (raw)\n${todos || '_none_'}\n`,
);
process.stdout.write(
  'Saarthi saved a pre-compact snapshot to .saarthi/memory/compactions. After compaction, re-read it and the task list before continuing.\n',
);
process.exit(0);
