/**
 * Operational commands:
 *   saarthi status                         one-screen overview of this project
 *   saarthi hooks list|enable|disable|profile
 *   saarthi skills stats                   usage from the skill-tracker hook vs installed skills
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalog } from '../lib/catalog.js';
import { loadManifest } from '../lib/apply.js';
import { c, log, table, readJSON, readText, writeJSON, exists, walk, STATE_DIR, PKG_ROOT, PKG } from '../lib/util.js';
import { resolveBase } from './install.js';
import { readInstincts } from './memory.js';
import { measureHarness } from './insight.js';
import { scanPath, grade } from './scan.js';

const configPath = (base) => path.join(base, STATE_DIR, 'config.json');
const readConfig = (base) => readJSON(configPath(base), {}) || {};

export function status(args) {
  const base = resolveBase(args);
  const m = loadManifest(base);
  const rows = [];
  if (!m) {
    rows.push(['install', c.yellow('not installed — run `saarthi setup`')]);
  } else {
    const missing = m.files.filter((f) => f.type === 'file' && !exists(path.join(base, f.path))).length;
    rows.push(['install', `v${m.version} · ${m.profile}${m.packs?.length ? ' + ' + m.packs.join(', ') : ''} · ${m.targets.join(', ')}`]);
    rows.push(['health', missing ? c.red(`${missing} file(s) missing — run \`saarthi repair\``) : c.green('all tracked files present')]);
    if (m.version !== PKG.version) rows.push(['update', c.yellow(`installed ${m.version}, CLI ${PKG.version} — run \`saarthi repair\``)]);
    const budgets = m.targets.map((t) => {
      try {
        return `${t} ${measureHarness(base, t).total.toLocaleString()}`;
      } catch {
        return null;
      }
    });
    rows.push(['context / turn', budgets.filter(Boolean).join(' · ') + ' tokens']);
  }
  const cfg = readConfig(base);
  rows.push([
    'hook profile',
    `${process.env.SAARTHI_HOOK_PROFILE || cfg.hookProfile || 'standard'}${(cfg.disabledHooks || []).length ? ` · disabled: ${cfg.disabledHooks.join(', ')}` : ''}`,
  ]);
  const g = grade(scanPath(base).findings);
  rows.push(['shield', `${g.letter} (${g.score}/100)`]);
  const inst = readInstincts(base);
  rows.push(['instincts', `${inst.length} (${inst.filter((i) => i.confidence >= 0.8).length} ready to promote)`]);
  const sessDir = path.join(base, STATE_DIR, 'memory', 'sessions');
  const sessions = exists(sessDir)
    ? fs
        .readdirSync(sessDir)
        .filter((f) => f.endsWith('.md'))
        .sort()
    : [];
  if (sessions.length) {
    const last = readText(path.join(sessDir, sessions[sessions.length - 1]), '');
    const goal = (last.split('\n').find((l) => l.startsWith('**Goal:**')) || '').replace('**Goal:**', '').trim();
    rows.push(['last session', `${sessions[sessions.length - 1].replace('.md', '')} — ${goal.slice(0, 70)}`]);
  } else rows.push(['last session', c.dim('none yet')]);
  if (args.json)
    return console.log(JSON.stringify(Object.fromEntries(rows.map(([k, v]) => [k, v.replace(/\x1b\[[0-9;]*m/g, '')])), null, 2));
  log.step(`Saarthi status — ${base}`);
  console.log(table(rows));
}

export function hooks(args) {
  const base = resolveBase(args);
  const sub = args._[1] || 'list';
  const registry = readJSON(path.join(PKG_ROOT, 'hooks', 'registry.json'));
  const cfg = readConfig(base);
  const m = loadManifest(base);
  const installed = new Set(
    (m?.files || []).filter((f) => f.path.startsWith(`${STATE_DIR}/hooks/`)).map((f) => path.basename(f.path, '.cjs')),
  );
  if (sub === 'list') {
    const profile = process.env.SAARTHI_HOOK_PROFILE || cfg.hookProfile || 'standard';
    log.step(`Hooks (profile: ${profile})`);
    const tiers = ['minimal', 'standard', 'strict'];
    return console.log(
      table(
        registry.hooks.map((h) => {
          const off = (cfg.disabledHooks || []).includes(h.id);
          const tierOff = tiers.indexOf(h.tier) > tiers.indexOf(profile);
          const state = !installed.has(h.id)
            ? c.dim('not installed')
            : off
              ? c.yellow('disabled')
              : tierOff
                ? c.yellow('off (profile)')
                : c.green('on');
          return [h.id, h.tier, state, h.description.slice(0, 80)];
        }),
        ['hook', 'tier', 'state', 'what it does'],
      ),
    );
  }
  if (sub === 'enable' || sub === 'disable') {
    const id = args._[2];
    if (!registry.hooks.some((h) => h.id === id)) throw new Error(`Unknown hook "${id}". Run \`saarthi hooks list\`.`);
    const set = new Set(cfg.disabledHooks || []);
    if (sub === 'disable') set.add(id);
    else set.delete(id);
    writeJSON(configPath(base), { ...cfg, disabledHooks: [...set].sort() });
    return log.ok(`${id} ${sub}d for this project (.saarthi/config.json).`);
  }
  if (sub === 'profile') {
    const p = args._[2];
    if (!['minimal', 'standard', 'strict'].includes(p)) throw new Error('Usage: saarthi hooks profile minimal|standard|strict');
    writeJSON(configPath(base), { ...cfg, hookProfile: p });
    return log.ok(`Hook profile set to ${p}.`);
  }
  throw new Error('Usage: saarthi hooks list | enable <id> | disable <id> | profile <minimal|standard|strict>');
}

export function skills(args) {
  const base = resolveBase(args);
  const sub = args._[1] || 'stats';
  if (sub !== 'stats') throw new Error('Usage: saarthi skills stats [--days 30]');
  const days = Number(args.days || 30);
  const since = Date.now() - days * 86400e3;
  const counts = new Map();
  const last = new Map();
  for (const line of readText(path.join(base, STATE_DIR, 'cache', 'skills.jsonl'), '').split('\n')) {
    if (!line) continue;
    try {
      const e = JSON.parse(line);
      if (Date.parse(e.at) < since) continue;
      counts.set(e.skill, (counts.get(e.skill) || 0) + 1);
      last.set(e.skill, e.at);
    } catch {}
  }
  const installedDirs = [
    '.claude/skills',
    '.codex/skills',
    '.opencode/skill',
    '.agent/skills',
    '.kimi/skills',
    '.qoder/skills',
    '.codebuddy/skills',
  ];
  const installed = new Set();
  for (const d of installedDirs)
    for (const f of walk(path.join(base, d), (p) => p.endsWith('SKILL.md'))) installed.add(path.basename(path.dirname(f)));
  if (!installed.size) for (const s of loadCatalog(PKG_ROOT).skills) installed.add(s.name);
  const used = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const unused = [...installed].filter((s) => !counts.has(s)).sort();
  if (args.json) return console.log(JSON.stringify({ days, used: Object.fromEntries(used), unused }, null, 2));
  log.step(`Skill usage, last ${days} days`);
  if (used.length)
    console.log(
      table(
        used.map(([s, n]) => [s, n, last.get(s).slice(0, 10)]),
        ['skill', 'uses', 'last used'],
      ),
    );
  else log.info('No usage recorded yet. The skill-tracker hook records it (standard profile, Claude Code).');
  console.log();
  log.info(`${unused.length} of ${installed.size} installed skills unused in this window.`);
  if (used.length && unused.length > installed.size * 0.7)
    log.info('Consider a smaller profile or fewer packs; unused skill descriptions still cost context every turn.');
}
