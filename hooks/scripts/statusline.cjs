#!/usr/bin/env node
// Claude Code status line: model · project (branch) · context used · session cost · Saarthi memory.
// Install with `saarthi install --target claude --statusline`.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

let input = {};
try {
  input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {}
const dir = (input.workspace && input.workspace.current_dir) || input.cwd || process.cwd();
const parts = [];
parts.push((input.model && (input.model.display_name || input.model.id)) || 'Claude');

let branch = '';
try {
  branch = execFileSync('git', ['-C', dir, 'branch', '--show-current'], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 500 })
    .toString()
    .trim();
} catch {}
parts.push(path.basename(dir) + (branch ? ` (${branch})` : ''));

// Context used: input + cache tokens of the most recent assistant turn in the transcript.
try {
  const tail = fs.readFileSync(input.transcript_path, 'utf8').trimEnd().split('\n').slice(-60).reverse();
  for (const line of tail) {
    if (!line.includes('"usage"')) continue;
    const u = JSON.parse(line).message.usage;
    const used = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    if (used) {
      parts.push(`ctx ${Math.round(used / 1000)}k`);
      break;
    }
  }
} catch {}

if (input.cost && typeof input.cost.total_cost_usd === 'number') parts.push(`$${input.cost.total_cost_usd.toFixed(2)}`);

try {
  const inst = fs
    .readFileSync(path.join(dir, '.saarthi', 'memory', 'instincts.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean).length;
  if (inst) parts.push(`${inst} instincts`);
} catch {}

process.stdout.write(parts.join(' · '));
