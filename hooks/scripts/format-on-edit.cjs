#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): runs the project's formatter on the edited file if one is installed.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { readInput, filePathOf, projectDir, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'format-on-edit')) process.exit(0);
const file = filePathOf(input);
if (!file || !fs.existsSync(file)) process.exit(0);
const root = projectDir(input);
const ext = path.extname(file);
const bin = (name) => {
  const local = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
  return fs.existsSync(local) ? local : null;
};
const which = (cmd) => spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' }).status === 0;
let run = null;
if (['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.scss', '.md', '.html', '.yaml', '.yml'].includes(ext)) {
  if (bin('biome') && fs.existsSync(path.join(root, 'biome.json'))) run = [bin('biome'), ['format', '--write', file]];
  else if (bin('prettier')) run = [bin('prettier'), ['--write', '--log-level', 'warn', file]];
} else if (ext === '.py') {
  if (which('ruff')) run = ['ruff', ['format', file]];
  else if (which('black')) run = ['black', ['-q', file]];
} else if (ext === '.go' && which('gofmt')) run = ['gofmt', ['-w', file]];
else if (ext === '.rs' && which('rustfmt')) run = ['rustfmt', ['--edition', '2021', file]];
else if (['.java', '.kt'].includes(ext) && which('google-java-format') && ext === '.java') run = ['google-java-format', ['-i', file]];
if (run) spawnSync(run[0], run[1], { cwd: root, stdio: 'ignore', timeout: 20000 });
process.exit(0);
