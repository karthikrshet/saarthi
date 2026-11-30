import fs from 'node:fs';
import path from 'node:path';
import { c, log, walk, readText, estimateTokens, table, homeDir, exists, parseFrontmatter, rel } from '../lib/util.js';
import { resolveBase } from './install.js';

/**
 * Context budget: estimates what each harness loads on every turn (always-on rules + memory files,
 * agent/skill/command descriptions, MCP tool schemas) and flags the heaviest items.
 */
export function budget(args) {
  const base = resolveBase(args);
  const limit = Number(args.limit || 200000);
  const rows = [];
  const add = (category, item, tokens, note = '') => rows.push({ category, item, tokens, note });

  // Always-loaded memory files, following @imports one level deep.
  for (const f of ['CLAUDE.md', 'AGENTS.md', 'GEMINI.md', 'QWEN.md', '.rules', '.github/copilot-instructions.md', '.claude/CLAUDE.md']) {
    const abs = path.join(base, f);
    const t = readText(abs);
    if (t == null) continue;
    add('always-on', f, estimateTokens(t));
    for (const m of t.matchAll(/^@(\S+)/gm)) {
      const imp = m[1].startsWith('~') ? path.join(homeDir(), m[1].slice(2)) : path.join(base, m[1]);
      const it = readText(imp);
      if (it != null) add('always-on', `↳ ${m[1]}`, estimateTokens(it));
    }
  }
  for (const dir of ['.cursor/rules', '.windsurf/rules', '.kiro/steering', '.agent/rules', '.github/instructions']) {
    for (const f of walk(path.join(base, dir))) {
      const { meta } = parseFrontmatter(readText(f, ''));
      const always = meta.alwaysApply === true || meta.trigger === 'always_on' || meta.inclusion === 'always' || meta.applyTo === '**';
      if (always) add('always-on', rel(base, f), estimateTokens(readText(f)));
    }
  }

  // Descriptions are always in context; bodies load on demand.
  const descCost = (dir, label) => {
    let total = 0;
    let n = 0;
    for (const f of walk(path.join(base, dir), (p) => p.endsWith('.md'))) {
      if (label === 'skills' && !f.endsWith('SKILL.md')) continue;
      const { meta } = parseFrontmatter(readText(f, ''));
      total += estimateTokens(`${meta.name || ''} ${meta.description || ''}`) + 6;
      n++;
    }
    if (n) add('descriptions', `${dir} (${n} ${label})`, total, 'bodies load on demand');
  };
  descCost('.claude/agents', 'agents');
  descCost('.claude/skills', 'skills');
  descCost('.claude/commands', 'commands');

  // MCP: each tool definition typically costs 300–800 tokens.
  for (const f of ['.mcp.json', '.cursor/mcp.json', '.gemini/settings.json', '.vscode/mcp.json']) {
    const t = readText(path.join(base, f));
    if (!t) continue;
    try {
      const j = JSON.parse(t);
      const servers = j.mcpServers || j.servers || {};
      for (const name of Object.keys(servers)) add('mcp', `${f} → ${name}`, 6000, 'estimate: ~10–20 tools × 300–600 tokens');
    } catch {}
  }

  rows.sort((a, b) => b.tokens - a.tokens);
  const total = rows.reduce((s, r) => s + r.tokens, 0);
  const pct = ((total / limit) * 100).toFixed(1);

  if (args.json) return console.log(JSON.stringify({ base, total, limit, rows }, null, 2));
  log.step(`Context budget for ${base}`);
  console.log(table(rows.map((r) => [r.category, r.item, r.tokens.toLocaleString(), c.dim(r.note)]), ['category', 'item', 'tokens', 'note']));
  const col = total / limit > 0.15 ? c.red : total / limit > 0.07 ? c.yellow : c.green;
  console.log(`\nBaseline per turn: ${col(c.bold(total.toLocaleString()))} tokens (${pct}% of ${limit.toLocaleString()})`);
  const tips = [];
  if (rows.some((r) => r.category === 'always-on' && r.tokens > 3000)) tips.push('Move long always-on rules into skills so they load only when relevant.');
  if (rows.filter((r) => r.category === 'mcp').length > 4) tips.push('Disable MCP servers you are not using this session; prefer CLI-wrapping skills.');
  if (rows.some((r) => r.category === 'descriptions' && r.tokens > 8000)) tips.push('Use a smaller install profile or `--only skills` with fewer packs.');
  tips.forEach((t) => log.info(t));
  return { total, rows };
}

const PRICES = {
  // USD per million tokens: input, output, cache write, cache read. Override with SAARTHI_PRICES=path.json
  opus: [15, 75, 18.75, 1.5],
  sonnet: [3, 15, 3.75, 0.3],
  haiku: [1, 5, 1.25, 0.1],
  fable: [15, 75, 18.75, 1.5],
  default: [3, 15, 3.75, 0.3],
};

function priceFor(model) {
  const custom = process.env.SAARTHI_PRICES && exists(process.env.SAARTHI_PRICES) ? JSON.parse(readText(process.env.SAARTHI_PRICES)) : {};
  const table = { ...PRICES, ...custom };
  const key = Object.keys(table).find((k) => k !== 'default' && (model || '').toLowerCase().includes(k));
  return table[key || 'default'];
}

function parseSince(s) {
  if (!s) return 0;
  const m = /^(\d+)([hdw])$/.exec(s);
  if (!m) return Date.parse(s) || 0;
  const ms = { h: 3600e3, d: 86400e3, w: 604800e3 }[m[2]];
  return Date.now() - Number(m[1]) * ms;
}

/** Token + cost report from Claude Code transcripts (~/.claude/projects/**.jsonl). */
export function cost(args) {
  const dir = args.transcripts || path.join(homeDir(), '.claude', 'projects');
  const since = parseSince(args.since || '7d');
  const groupBy = args.by || 'day';
  const agg = new Map();
  let files = 0;
  for (const f of walk(dir, (p) => p.endsWith('.jsonl'))) {
    if (fs.statSync(f).mtimeMs < since) continue;
    files++;
    const project = path.basename(path.dirname(f));
    for (const line of readText(f, '').split('\n')) {
      if (!line.includes('"usage"')) continue;
      let e;
      try {
        e = JSON.parse(line);
      } catch {
        continue;
      }
      const u = e.message?.usage;
      if (!u) continue;
      const ts = Date.parse(e.timestamp || 0);
      if (ts && ts < since) continue;
      const model = e.message?.model || 'unknown';
      const key = groupBy === 'model' ? model : groupBy === 'project' ? project : (e.timestamp || '').slice(0, 10) || 'unknown';
      const a = agg.get(key) || { input: 0, output: 0, cacheWrite: 0, cacheRead: 0, cost: 0, calls: 0 };
      const [pi, po, pw, pr] = priceFor(model);
      const inp = u.input_tokens || 0, out = u.output_tokens || 0, cw = u.cache_creation_input_tokens || 0, cr = u.cache_read_input_tokens || 0;
      a.input += inp; a.output += out; a.cacheWrite += cw; a.cacheRead += cr; a.calls++;
      a.cost += (inp * pi + out * po + cw * pw + cr * pr) / 1e6;
      agg.set(key, a);
    }
  }
  const rows = [...agg.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const tot = rows.reduce((s, [, a]) => ({ input: s.input + a.input, output: s.output + a.output, cacheRead: s.cacheRead + a.cacheRead, cacheWrite: s.cacheWrite + a.cacheWrite, cost: s.cost + a.cost, calls: s.calls + a.calls }), { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0, calls: 0 });
  if (args.json) return console.log(JSON.stringify({ files, groupBy, rows: Object.fromEntries(rows), total: tot }, null, 2));
  log.step(`Usage from ${files} transcript(s) since ${new Date(since).toISOString().slice(0, 10)} (by ${groupBy})`);
  if (!rows.length) return log.warn(`No usage found in ${dir}`);
  const k = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n));
  console.log(table(rows.map(([key, a]) => [key, a.calls, k(a.input), k(a.output), k(a.cacheRead), `$${a.cost.toFixed(2)}`]), [groupBy, 'calls', 'input', 'output', 'cache read', 'est. cost']));
  const hit = tot.cacheRead / Math.max(1, tot.cacheRead + tot.input + tot.cacheWrite);
  console.log(`\nTotal: ${c.bold('$' + tot.cost.toFixed(2))} · cache hit rate ${(hit * 100).toFixed(0)}%`);
  if (hit < 0.5) log.info('Low cache hit rate: keep CLAUDE.md/rules stable during a session and avoid toggling MCP servers mid-task.');
  log.info('Prices are list-price estimates; set SAARTHI_PRICES=prices.json to override.');
  return { rows, total: tot };
}
