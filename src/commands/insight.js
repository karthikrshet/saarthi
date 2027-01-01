import fs from 'node:fs';
import path from 'node:path';
import { c, log, walk, readText, estimateTokens, table, homeDir, exists, parseFrontmatter, rel } from '../lib/util.js';
import { resolveBase } from './install.js';
import { loadManifest } from '../lib/apply.js';

/**
 * Context budget: estimates what each harness loads on every turn — always-on rules and memory
 * files, agent/skill/command descriptions, and MCP tool schemas — and flags the heaviest items.
 * Each harness only reads its own files, so totals are reported per harness.
 */
const MCP_TOKENS_PER_SERVER = 6000; // ~10–20 tools × 300–600 tokens of schema each

const HARNESS_LAYOUT = {
  claude: {
    memory: ['CLAUDE.md', '.claude/CLAUDE.md'],
    descriptions: { '.claude/agents': 'agents', '.claude/skills': 'skills', '.claude/commands': 'commands' },
    mcp: ['.mcp.json'],
  },
  codex: { memory: ['AGENTS.md'], descriptions: { '.codex/skills': 'skills' }, mcpToml: '.codex/config.toml' },
  cursor: { ruleDirs: ['.cursor/rules'], mcp: ['.cursor/mcp.json'] },
  opencode: {
    memory: ['AGENTS.md'],
    descriptions: { '.opencode/agent': 'agents', '.opencode/skill': 'skills', '.opencode/command': 'commands' },
    mcp: ['opencode.json'],
  },
  gemini: { memory: ['GEMINI.md'], mcp: ['.gemini/settings.json'] },
  qwen: { memory: ['QWEN.md'], mcp: ['.qwen/settings.json'] },
  copilot: { memory: ['.github/copilot-instructions.md'], ruleDirs: ['.github/instructions'], mcp: ['.vscode/mcp.json'] },
  windsurf: { ruleDirs: ['.windsurf/rules'] },
  kiro: { ruleDirs: ['.kiro/steering'], mcp: ['.kiro/settings/mcp.json'] },
  antigravity: { ruleDirs: ['.agent/rules'] },
  zed: { memory: ['.rules'] },
  trae: { memory: ['.trae/rules/project_rules.md'] },
  codebuddy: {
    memory: ['CODEBUDDY.md'],
    descriptions: { '.codebuddy/agents': 'agents', '.codebuddy/skills': 'skills', '.codebuddy/commands': 'commands' },
  },
  qoder: {
    ruleDirs: ['.qoder/rules'],
    descriptions: { '.qoder/agents': 'agents', '.qoder/skills': 'skills', '.qoder/commands': 'commands' },
  },
  kimi: { memory: ['AGENTS.md'], descriptions: { '.kimi/agents': 'agents', '.kimi/skills': 'skills', '.kimi/commands': 'commands' } },
  grok: { memory: ['.grok/GROK.md'], descriptions: { '.grok/agents': 'agents', '.grok/skills': 'skills', '.grok/commands': 'commands' } },
  hermes: { memory: ['AGENTS.md'], descriptions: { '.hermes/skills': 'skills', '.hermes/commands': 'commands' } },
  pi: { memory: ['AGENTS.md'], descriptions: { '.pi/skills': 'skills', '.pi/commands': 'commands' } },
  openclaw: { memory: ['AGENTS.md'], descriptions: { '.openclaw/skills': 'skills' } },
  adal: { memory: ['AGENTS.md'], descriptions: { '.adal/agents': 'agents', '.adal/skills': 'skills', '.adal/commands': 'commands' } },
};

function isAlwaysOn(meta) {
  return (
    meta.alwaysApply === true ||
    meta.trigger === 'always_on' ||
    meta.inclusion === 'always' ||
    meta.applyTo === '**' ||
    (!('alwaysApply' in meta) && !('trigger' in meta) && !('inclusion' in meta) && !('applyTo' in meta))
  );
}

function mcpServerNames(base, file) {
  const t = readText(path.join(base, file));
  if (!t) return [];
  try {
    const j = JSON.parse(t);
    return Object.keys(j.mcpServers || j.servers || j.mcp || {});
  } catch {
    return [];
  }
}

export function measureHarness(base, id) {
  const layout = HARNESS_LAYOUT[id];
  const rows = [];
  const add = (category, item, tokens, note = '') => rows.push({ category, item, tokens, note });

  for (const f of layout.memory || []) {
    const t = readText(path.join(base, f));
    if (t == null) continue;
    add('always-on', f, estimateTokens(t));
    for (const m of t.matchAll(/^@(\S+)/gm)) {
      const imp = m[1].startsWith('~') ? path.join(homeDir(), m[1].slice(2)) : path.join(base, m[1]);
      const it = readText(imp);
      if (it != null) add('always-on', `↳ ${m[1]}`, estimateTokens(it));
    }
  }
  for (const dir of layout.ruleDirs || []) {
    let onDemand = 0;
    let n = 0;
    for (const f of walk(path.join(base, dir))) {
      const text = readText(f, '');
      const { meta } = parseFrontmatter(text);
      if (isAlwaysOn(meta)) add('always-on', rel(base, f), estimateTokens(text));
      else {
        onDemand += estimateTokens(String(meta.description || '')) + 6;
        n++;
      }
    }
    if (n) add('descriptions', `${dir} (${n} on-demand rules)`, onDemand, 'bodies load on demand');
  }
  for (const [dir, label] of Object.entries(layout.descriptions || {})) {
    let total = 0;
    let n = 0;
    for (const f of walk(path.join(base, dir), (p) => p.endsWith('.md'))) {
      if (label === 'skills' && !f.endsWith('SKILL.md')) continue;
      const { meta } = parseFrontmatter(readText(f, ''));
      total += estimateTokens(`${meta.name || ''} ${meta.description || ''}`) + 6;
      n++;
    }
    if (n) add('descriptions', `${dir} (${n} ${label})`, total, 'bodies load on demand');
  }
  for (const f of layout.mcp || []) {
    for (const name of mcpServerNames(base, f)) add('mcp', `${f} → ${name}`, MCP_TOKENS_PER_SERVER, 'estimate');
  }
  if (layout.mcpToml) {
    const t = readText(path.join(base, layout.mcpToml), '');
    for (const m of t.matchAll(/^\[mcp_servers\.([^\]]+)\]/gm))
      add('mcp', `${layout.mcpToml} → ${m[1]}`, MCP_TOKENS_PER_SERVER, 'estimate');
  }
  rows.sort((a, b) => b.tokens - a.tokens);
  return { harness: id, total: rows.reduce((s, r) => s + r.tokens, 0), rows };
}

export function budget(args) {
  const base = resolveBase(args);
  const limit = Number(args.limit || 200000);
  const manifest = loadManifest(base);
  const wanted = args.harness ? [args.harness] : manifest?.targets?.length ? manifest.targets : Object.keys(HARNESS_LAYOUT);
  const results = wanted
    .map((h) => {
      if (!HARNESS_LAYOUT[h]) throw new Error(`Unknown harness "${h}". Use one of: ${Object.keys(HARNESS_LAYOUT).join(', ')}`);
      return measureHarness(base, h);
    })
    .filter((r) => r.rows.length);

  if (args.json) return console.log(JSON.stringify({ base, limit, harnesses: results }, null, 2));
  log.step(`Context budget for ${base}`);
  if (!results.length) return log.warn('No harness configuration found.');
  for (const r of results) {
    const pct = (r.total / limit) * 100;
    const col = pct > 15 ? c.red : pct > 7 ? c.yellow : c.green;
    console.log(
      `\n${c.bold(r.harness)}  ${col(r.total.toLocaleString() + ' tokens')} per turn (${pct.toFixed(1)}% of ${limit.toLocaleString()})`,
    );
    const top = args.verbose ? r.rows : r.rows.slice(0, 8);
    console.log(
      table(
        top.map((x) => [x.category, x.item, x.tokens.toLocaleString(), c.dim(x.note)]),
        ['category', 'item', 'tokens', 'note'],
      ),
    );
    if (!args.verbose && r.rows.length > top.length) console.log(c.dim(`  … ${r.rows.length - top.length} smaller items (use --verbose)`));
  }
  const all = results.flatMap((r) => r.rows);
  const tips = [];
  if (all.some((x) => x.category === 'always-on' && x.tokens > 3000))
    tips.push('A memory/rules file is over 3k tokens: move detail into skills so it loads only when relevant.');
  if (results.some((r) => r.rows.filter((x) => x.category === 'mcp').length > 3))
    tips.push('More than 3 MCP servers in one harness: disable the ones you are not using in this project.');
  if (all.some((x) => x.category === 'descriptions' && x.tokens > 4000))
    tips.push('Large description index: install a smaller profile or fewer packs (`saarthi install --profile minimal`).');
  if (tips.length) console.log();
  tips.forEach((t) => log.info(t));
  return { results };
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
      const inp = u.input_tokens || 0,
        out = u.output_tokens || 0,
        cw = u.cache_creation_input_tokens || 0,
        cr = u.cache_read_input_tokens || 0;
      a.input += inp;
      a.output += out;
      a.cacheWrite += cw;
      a.cacheRead += cr;
      a.calls++;
      a.cost += (inp * pi + out * po + cw * pw + cr * pr) / 1e6;
      agg.set(key, a);
    }
  }
  const rows = [...agg.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const tot = rows.reduce(
    (s, [, a]) => ({
      input: s.input + a.input,
      output: s.output + a.output,
      cacheRead: s.cacheRead + a.cacheRead,
      cacheWrite: s.cacheWrite + a.cacheWrite,
      cost: s.cost + a.cost,
      calls: s.calls + a.calls,
    }),
    { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0, calls: 0 },
  );
  if (args.json) return console.log(JSON.stringify({ files, groupBy, rows: Object.fromEntries(rows), total: tot }, null, 2));
  log.step(`Usage from ${files} transcript(s) since ${new Date(since).toISOString().slice(0, 10)} (by ${groupBy})`);
  if (!rows.length) return log.warn(`No usage found in ${dir}`);
  const k = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n));
  console.log(
    table(
      rows.map(([key, a]) => [key, a.calls, k(a.input), k(a.output), k(a.cacheRead), `$${a.cost.toFixed(2)}`]),
      [groupBy, 'calls', 'input', 'output', 'cache read', 'est. cost'],
    ),
  );
  const hit = tot.cacheRead / Math.max(1, tot.cacheRead + tot.input + tot.cacheWrite);
  console.log(`\nTotal: ${c.bold('$' + tot.cost.toFixed(2))} · cache hit rate ${(hit * 100).toFixed(0)}%`);
  if (hit < 0.5) log.info('Low cache hit rate: keep CLAUDE.md/rules stable during a session and avoid toggling MCP servers mid-task.');
  log.info('Prices are list-price estimates; set SAARTHI_PRICES=prices.json to override.');
  return { rows, total: tot };
}
