#!/usr/bin/env node
// Stop / SessionEnd: writes a compact session summary (goal, files touched, commands, open items) to .saarthi/memory/sessions.
const fs = require('node:fs');
const path = require('node:path');
const { readInput, stateDir, disabled, appendJSONL } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'session-end') || !input.transcript_path) process.exit(0);
let entries = [];
try {
  entries = fs
    .readFileSync(input.transcript_path, 'utf8')
    .trim()
    .split('\n')
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
} catch {
  process.exit(0);
}

const userTexts = [];
const files = new Set();
const commands = [];
let lastAssistant = '';
const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
for (const e of entries) {
  const m = e.message;
  if (!m) continue;
  if (e.type === 'user' && typeof m.content === 'string' && !m.content.startsWith('<')) userTexts.push(m.content);
  if (e.type === 'user' && Array.isArray(m.content))
    for (const b of m.content) if (b.type === 'text' && !b.text.startsWith('<')) userTexts.push(b.text);
  if (e.type === 'assistant' && Array.isArray(m.content)) {
    for (const b of m.content) {
      if (b.type === 'tool_use' && ['Write', 'Edit', 'MultiEdit'].includes(b.name) && b.input?.file_path) files.add(b.input.file_path);
      if (b.type === 'tool_use' && b.name === 'Bash' && b.input?.command) commands.push(b.input.command.split('\n')[0].slice(0, 120));
      if (b.type === 'text') lastAssistant = b.text;
    }
    if (m.usage) {
      usage.input += m.usage.input_tokens || 0;
      usage.output += m.usage.output_tokens || 0;
      usage.cacheRead += m.usage.cache_read_input_tokens || 0;
      usage.cacheWrite += m.usage.cache_creation_input_tokens || 0;
    }
  }
}
if (!userTexts.length) process.exit(0);
const cwd = input.cwd || process.cwd();
const relp = (p) => (path.relative(cwd, p) || p).split(path.sep).join('/');
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
const md = [
  `# Session ${stamp}`,
  '',
  `**Goal:** ${userTexts[0].replace(/\s+/g, ' ').slice(0, 240)}`,
  '',
  userTexts.length > 1
    ? `**Follow-ups:**\n${userTexts
        .slice(1, 6)
        .map((t) => `- ${t.replace(/\s+/g, ' ').slice(0, 160)}`)
        .join('\n')}\n`
    : '',
  `**Files touched (${files.size}):**`,
  ...[...files].slice(0, 30).map((f) => `- ${relp(f)}`),
  '',
  commands.length
    ? `**Commands run:**\n${[...new Set(commands)]
        .slice(-12)
        .map((c) => `- \`${c}\``)
        .join('\n')}\n`
    : '',
  `**Where it ended:** ${lastAssistant.replace(/\s+/g, ' ').slice(0, 400)}`,
  '',
  `_tokens: in ${usage.input} · out ${usage.output} · cache read ${usage.cacheRead}_`,
]
  .filter((l) => l !== '')
  .join('\n');
const dir = stateDir(input, 'memory', 'sessions');
fs.writeFileSync(path.join(dir, `${stamp}.md`), md + '\n');
// keep the 30 most recent
const all = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .sort();
for (const f of all.slice(0, Math.max(0, all.length - 30))) fs.rmSync(path.join(dir, f));
appendJSONL(path.join(stateDir(input, 'cache'), 'usage.jsonl'), {
  at: new Date().toISOString(),
  session: input.session_id,
  ...usage,
  files: files.size,
});
process.exit(0);
