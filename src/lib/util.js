import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PKG = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));
export const STATE_DIR = '.saarthi';
export const MANIFEST_FILE = 'installed.json';

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const wrap = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
export const c = {
  bold: wrap('1'),
  dim: wrap('2'),
  red: wrap('31'),
  green: wrap('32'),
  yellow: wrap('33'),
  blue: wrap('34'),
  magenta: wrap('35'),
  cyan: wrap('36'),
};

export const log = {
  info: (...a) => console.log(c.cyan('›'), ...a),
  ok: (...a) => console.log(c.green('✔'), ...a),
  warn: (...a) => console.log(c.yellow('!'), ...a),
  err: (...a) => console.error(c.red('✖'), ...a),
  step: (...a) => console.log(c.bold(c.magenta('◆')), c.bold(a.join(' '))),
};

export function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function exists(p) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}

export function readText(p, fallback = null) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return fallback;
  }
}

export function readJSON(p, fallback = null) {
  const t = readText(p);
  if (t == null) return fallback;
  try {
    return JSON.parse(t);
  } catch (e) {
    throw new Error(`Invalid JSON in ${p}: ${e.message}`);
  }
}

export function writeFile(p, content, mode) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  if (mode) fs.chmodSync(p, mode);
}

export function writeJSON(p, obj) {
  writeFile(p, JSON.stringify(obj, null, 2) + '\n');
}

export function walk(dir, filter = () => true) {
  const out = [];
  if (!exists(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      out.push(...walk(full, filter));
    } else if (filter(full)) out.push(full);
  }
  return out;
}

export function homeDir() {
  return process.env.SAARTHI_HOME || os.homedir();
}

export function rel(from, p) {
  return path.relative(from, p).split(path.sep).join('/');
}

/** Minimal YAML-subset frontmatter parser: scalars, quoted strings, inline [a, b] lists, booleans, numbers. */
export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  let lastKey = null;
  for (const raw of m[1].split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const listItem = /^\s+-\s+(.*)$/.exec(raw);
    if (listItem && lastKey) {
      if (!Array.isArray(meta[lastKey])) meta[lastKey] = [];
      meta[lastKey].push(scalar(listItem[1]));
      continue;
    }
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(raw);
    if (!kv) continue;
    lastKey = kv[1];
    meta[kv[1]] = kv[2] === '' ? [] : scalar(kv[2]);
  }
  return { meta, body: text.slice(m[0].length) };
}

function scalar(v) {
  v = v.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => scalar(s))
      .filter((s) => s !== '');
  }
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

export function stringifyFrontmatter(meta, body) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) lines.push(`${k}: [${v.join(', ')}]`);
    else if (typeof v === 'string' && /[:#\[\]{}]|^\s|\s$/.test(v)) lines.push(`${k}: ${JSON.stringify(v)}`);
    else lines.push(`${k}: ${v}`);
  }
  lines.push('---', '');
  return lines.join('\n') + body.replace(/^\n+/, '');
}

/** Replace or append a managed block delimited by saarthi markers inside a text file. */
export function upsertBlock(text, id, content, comment = ['<!--', '-->']) {
  const start = `${comment[0]} saarthi:${id}:start ${comment[1]}`;
  const end = `${comment[0]} saarthi:${id}:end ${comment[1]}`;
  const block = `${start}\n${content.trim()}\n${end}`;
  const re = new RegExp(`${escapeRe(start)}[\\s\\S]*?${escapeRe(end)}`);
  if (text && re.test(text)) return text.replace(re, block);
  return (text ? text.replace(/\s*$/, '') + '\n\n' : '') + block + '\n';
}

export function removeBlock(text, id, comment = ['<!--', '-->']) {
  const start = `${comment[0]} saarthi:${id}:start ${comment[1]}`;
  const end = `${comment[0]} saarthi:${id}:end ${comment[1]}`;
  const re = new RegExp(`\\n*${escapeRe(start)}[\\s\\S]*?${escapeRe(end)}\\n?`);
  return text.replace(re, '\n').replace(/\n{3,}/g, '\n\n');
}

export function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) args[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('-')) args[k] = argv[++i];
      else args[k] = true;
    } else if (a.startsWith('-') && a.length === 2) {
      args[a.slice(1)] = true;
    } else args._.push(a);
  }
  return args;
}

export function list(v) {
  if (!v || v === true) return [];
  return String(v)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function estimateTokens(text) {
  return Math.ceil((text || '').length / 4);
}

export function table(rows, headers) {
  const all = headers ? [headers, ...rows] : rows;
  const widths = all[0].map((_, i) => Math.max(...all.map((r) => String(r[i] ?? '').replace(/\x1b\[[0-9;]*m/g, '').length)));
  const fmt = (r) =>
    r
      .map((cell, i) => {
        const s = String(cell ?? '');
        const visible = s.replace(/\x1b\[[0-9;]*m/g, '').length;
        return s + ' '.repeat(widths[i] - visible);
      })
      .join('  ');
  const out = [];
  if (headers) {
    out.push(c.bold(fmt(headers)));
    out.push(c.dim(widths.map((w) => '─'.repeat(w)).join('  ')));
  }
  for (const r of rows) out.push(fmt(r));
  return out.join('\n');
}
