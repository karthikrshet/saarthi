#!/usr/bin/env node
// UserPromptSubmit: continuous learning. Detects corrections/preferences in the user's message and
// stores them as "instincts" with a confidence score that grows each time the same correction repeats.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { readInput, stateDir, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'learn-instincts')) process.exit(0);
const prompt = (input.prompt || '').trim();
if (!prompt || prompt.length > 600) process.exit(0);

const PATTERNS = [
  /\b(always|never|don't|do not|stop|please don't|from now on|prefer|instead of|use \S+ (not|instead))\b[^.!?\n]{6,160}/i,
  /\bno,? (use|do|make|put|call)\b[^.!?\n]{4,160}/i,
  /\bwe (use|prefer|don't use|never use)\b[^.!?\n]{4,160}/i,
];
let hit = null;
for (const re of PATTERNS) {
  const m = re.exec(prompt);
  if (m) {
    hit = m[0].trim();
    break;
  }
}
if (!hit) process.exit(0);
const text = hit.charAt(0).toUpperCase() + hit.slice(1).replace(/\s+/g, ' ');
const file = path.join(stateDir(input, 'memory'), 'instincts.jsonl');
let list = [];
try {
  list = fs
    .readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l));
} catch {}
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const existing = list.find((i) => norm(i.text) === norm(text));
const now = new Date().toISOString();
if (existing) {
  existing.confidence = Math.min(1, +(existing.confidence + 0.15).toFixed(2));
  existing.seen = (existing.seen || 1) + 1;
  existing.updatedAt = now;
} else {
  list.push({
    id: crypto.randomBytes(3).toString('hex'),
    text,
    tag: 'learned',
    source: 'hook',
    confidence: 0.4,
    seen: 1,
    createdAt: now,
    updatedAt: now,
  });
}
fs.writeFileSync(file, list.map((i) => JSON.stringify(i)).join('\n') + '\n');
process.exit(0);
