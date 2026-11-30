#!/usr/bin/env node
// SessionStart: loads the latest session summary and strongest instincts into context.
const fs = require('node:fs');
const path = require('node:path');
const { readInput, projectDir, addContext, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'session-start')) process.exit(0);
const mem = path.join(projectDir(input), '.saarthi', 'memory');
const out = [];

try {
  const sessions = fs
    .readdirSync(path.join(mem, 'sessions'))
    .filter((f) => f.endsWith('.md'))
    .sort();
  const last = sessions[sessions.length - 1];
  if (last) {
    const text = fs.readFileSync(path.join(mem, 'sessions', last), 'utf8');
    out.push(`## Previous session (${last.replace('.md', '')})\n${text.split('\n').slice(0, 40).join('\n')}`);
  }
} catch {}

try {
  const instincts = fs
    .readFileSync(path.join(mem, 'instincts.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  const strong = instincts
    .filter((i) => i.confidence >= 0.5)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 15);
  if (strong.length)
    out.push(`## Project instincts (learned preferences — follow unless told otherwise)\n${strong.map((i) => `- ${i.text}`).join('\n')}`);
} catch {}

if (out.length) addContext(`<saarthi-memory>\n${out.join('\n\n')}\n</saarthi-memory>`);
process.exit(0);
