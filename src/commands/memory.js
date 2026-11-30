/**
 * Memory: session summaries + "instincts" (small learned rules with confidence scores).
 * Storage: .saarthi/memory/sessions/*.md and .saarthi/memory/instincts.jsonl (project scope).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { c, log, readText, writeFile, table, exists, stringifyFrontmatter, STATE_DIR } from '../lib/util.js';
import { resolveBase } from './install.js';

export const memDir = (base) => path.join(base, STATE_DIR, 'memory');
export const instinctsFile = (base) => path.join(memDir(base), 'instincts.jsonl');

export function readInstincts(base) {
  const t = readText(instinctsFile(base), '');
  return t
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function writeInstincts(base, list) {
  writeFile(instinctsFile(base), list.map((i) => JSON.stringify(i)).join('\n') + (list.length ? '\n' : ''));
}

/** Add or reinforce an instinct. Similar text (normalized) increments confidence instead of duplicating. */
export function upsertInstinct(base, text, { tag = 'general', source = 'manual', delta = 0.15 } = {}) {
  const list = readInstincts(base);
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const n = norm(text);
  let hit = list.find((i) => norm(i.text) === n);
  if (hit) {
    hit.confidence = Math.min(1, +(hit.confidence + delta).toFixed(2));
    hit.seen = (hit.seen || 1) + 1;
    hit.updatedAt = new Date().toISOString();
  } else {
    hit = {
      id: crypto.randomBytes(3).toString('hex'),
      text: text.trim(),
      tag,
      source,
      confidence: source === 'manual' ? 0.7 : 0.4,
      seen: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.push(hit);
  }
  writeInstincts(base, list);
  return hit;
}

export function memory(args) {
  const base = resolveBase(args);
  const sub = args._[1] || 'list';
  const dir = memDir(base);

  if (sub === 'list') {
    const list = readInstincts(base).sort((a, b) => b.confidence - a.confidence);
    const sessions = exists(path.join(dir, 'sessions'))
      ? fs
          .readdirSync(path.join(dir, 'sessions'))
          .filter((f) => f.endsWith('.md'))
          .sort()
      : [];
    log.step(`Memory in ${dir}`);
    console.log(`${sessions.length} session summaries · ${list.length} instincts\n`);
    if (list.length)
      console.log(
        table(
          list.map((i) => [i.id, i.confidence.toFixed(2), i.seen, i.tag, i.text.slice(0, 80)]),
          ['id', 'conf', 'seen', 'tag', 'instinct'],
        ),
      );
    if (sessions.length) console.log(c.dim(`\nLatest session: ${sessions[sessions.length - 1]}`));
    return;
  }
  if (sub === 'add') {
    const text = args._.slice(2).join(' ');
    if (!text) throw new Error('Usage: saarthi memory add "<instinct text>" [--tag testing]');
    const i = upsertInstinct(base, text, { tag: args.tag || 'general' });
    return log.ok(`Instinct ${i.id} saved (confidence ${i.confidence}).`);
  }
  if (sub === 'forget') {
    const id = args._[2];
    const list = readInstincts(base);
    const next = list.filter((i) => i.id !== id);
    if (next.length === list.length) return log.warn(`No instinct ${id}`);
    writeInstincts(base, next);
    return log.ok(`Forgot ${id}.`);
  }
  if (sub === 'prune') {
    const min = Number(args['min-confidence'] || 0.3);
    const days = Number(args['older-than'] || 30);
    const cutoff = Date.now() - days * 86400e3;
    const list = readInstincts(base);
    const next = list.filter((i) => !(i.confidence < min && Date.parse(i.updatedAt) < cutoff));
    writeInstincts(base, next);
    return log.ok(`Pruned ${list.length - next.length} weak instinct(s).`);
  }
  if (sub === 'promote') {
    // Turn high-confidence instincts into a project skill so they load on demand instead of being re-learned.
    const min = Number(args['min-confidence'] || 0.8);
    const picked = readInstincts(base).filter((i) => (args._[2] ? i.id === args._[2] : i.confidence >= min));
    if (!picked.length) return log.warn('Nothing to promote.');
    const name = args.name || 'project-instincts';
    const body = `# Project instincts\n\nLearned from repeated corrections in this project. Follow these unless the user says otherwise.\n\n${picked.map((i) => `- ${i.text}`).join('\n')}\n`;
    const out = path.join(base, '.claude', 'skills', name, 'SKILL.md');
    writeFile(
      out,
      stringifyFrontmatter(
        {
          name,
          description: 'Project-specific conventions learned from past sessions. Use when writing or reviewing code in this repository.',
        },
        body,
      ),
    );
    return log.ok(`Promoted ${picked.length} instinct(s) to ${path.relative(base, out)}`);
  }
  if (sub === 'sessions') {
    const sd = path.join(dir, 'sessions');
    const files = exists(sd)
      ? fs
          .readdirSync(sd)
          .sort()
          .reverse()
          .slice(0, Number(args.limit || 10))
      : [];
    if (!files.length) return log.warn('No session summaries yet. They are written by the session-end hook or /save-session.');
    for (const f of files)
      console.log(
        c.bold(f),
        c.dim(
          readText(path.join(sd, f), '')
            .split('\n')
            .find((l) => l.startsWith('**Goal')) || '',
        ),
      );
    return;
  }
  if (sub === 'export') {
    const data = { instincts: readInstincts(base), exportedAt: new Date().toISOString() };
    const out = args.out || 'saarthi-memory.json';
    writeFile(out, JSON.stringify(data, null, 2));
    return log.ok(`Exported to ${out}`);
  }
  if (sub === 'import') {
    const data = JSON.parse(readText(args._[2] || args.file));
    for (const i of data.instincts || []) upsertInstinct(base, i.text, { tag: i.tag, source: 'import', delta: 0 });
    return log.ok(`Imported ${(data.instincts || []).length} instinct(s).`);
  }
  throw new Error(`Unknown memory subcommand "${sub}". Use list|add|forget|prune|promote|sessions|export|import`);
}
