import fs from 'node:fs';
import path from 'node:path';
import { loadCatalog, loadProfiles } from '../lib/catalog.js';
import { c, log, table, exists, writeFile, stringifyFrontmatter, readJSON, PKG_ROOT, walk } from '../lib/util.js';

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const TEMPLATES = {
  agent: (name) => stringifyFrontmatter(
    { name, description: `TODO: when should the main agent delegate to ${name}? Start with "Use when…".`, tools: 'Read, Grep, Glob, Bash', model: 'sonnet', tags: ['core'] },
    `# ${name}\n\nYou are a specialist. State your role in one sentence.\n\n## Process\n\n1. Gather context: read the files involved before judging.\n2. Do the work.\n3. Verify the result.\n\n## Output\n\nReturn a short report: what you found, what you changed, what is left.\n\n## Boundaries\n\n- Do not edit files outside the task scope.\n`,
  ),
  skill: (name) => stringifyFrontmatter(
    { name, description: `TODO: one sentence — what this does and when to use it (this text decides when it triggers).`, tags: ['core'] },
    `# ${name}\n\n## When to use\n\n- TODO\n\n## Procedure\n\n1. TODO\n\n## Checklist\n\n- [ ] TODO\n\n## Anti-patterns\n\n- TODO\n`,
  ),
  command: (name) => stringifyFrontmatter(
    { description: `TODO: what /${name} does`, 'argument-hint': '[args]', tags: ['core'] },
    `Run the ${name} workflow for: $ARGUMENTS\n\n1. TODO\n2. TODO\n\nFinish with a short summary of what changed.\n`,
  ),
  rule: (name) => stringifyFrontmatter({ name, description: `TODO: what standard ${name} enforces` }, `# ${name}\n\n- TODO\n`),
};

export function scaffold(args) {
  const kind = args._[1];
  const name = args._[2];
  if (!TEMPLATES[kind] || !name) throw new Error('Usage: saarthi new <agent|skill|command|rule> <kebab-name> [--pack common] [--dir path]');
  if (!NAME_RE.test(name)) throw new Error(`Name must be kebab-case: ${name}`);
  const root = path.resolve(args.dir || (exists(path.join(process.cwd(), 'skills')) && exists(path.join(process.cwd(), 'agents')) ? process.cwd() : path.join(process.cwd(), '.claude')));
  const target = {
    agent: path.join(root, 'agents', `${name}.md`),
    skill: path.join(root, 'skills', name, 'SKILL.md'),
    command: path.join(root, 'commands', `${name}.md`),
    rule: path.join(root, 'rules', args.pack || 'common', `${name}.md`),
  }[kind];
  if (exists(target) && !args.force) throw new Error(`${target} already exists (use --force)`);
  writeFile(target, TEMPLATES[kind](name));
  log.ok(`Created ${path.relative(process.cwd(), target)}`);
  log.info('Fill in the TODOs, then run `saarthi validate`.');
}

/** Validate every component in a catalog root against the schema rules. */
export function validateCatalog(root = PKG_ROOT) {
  const cat = loadCatalog(root);
  const profiles = readJSON(path.join(root, 'manifests', 'profiles.json'), { profiles: {}, packs: {} });
  const knownTags = new Set(readJSON(path.join(root, 'schemas', 'tags.json'), { tags: [] }).tags);
  const errors = [];
  const warns = [];
  const names = new Map();
  for (const it of [...cat.agents, ...cat.skills, ...cat.commands]) {
    const where = it.relFile;
    const key = `${it.kind}:${it.name}`;
    if (names.has(key)) errors.push(`${where}: duplicate ${it.kind} name "${it.name}" (also ${names.get(key)})`);
    names.set(key, where);
    if (!NAME_RE.test(it.name)) errors.push(`${where}: name "${it.name}" is not kebab-case`);
    const expected = it.kind === 'skill' ? path.basename(path.dirname(it.file)) : path.basename(it.file, '.md');
    if (it.name !== expected) errors.push(`${where}: name "${it.name}" must match file name "${expected}"`);
    if (!it.description) errors.push(`${where}: missing description`);
    else if (it.description.length > 1024) errors.push(`${where}: description over 1024 chars`);
    else if (it.description.length < 30) warns.push(`${where}: description is very short — it decides when this triggers`);
    if (/TODO/.test(it.description)) errors.push(`${where}: description still has TODO`);
    if (!it.tags.length) errors.push(`${where}: no tags (profiles select by tag)`);
    for (const t of it.tags) if (knownTags.size && !knownTags.has(t)) errors.push(`${where}: unknown tag "${t}" (add it to schemas/tags.json)`);
    if (it.body.trim().length < 200) warns.push(`${where}: body is thin (<200 chars)`);
    if (it.kind === 'agent' && !it.meta.tools) warns.push(`${where}: agent has no tools list (inherits all tools)`);
  }
  for (const r of cat.rules) if (!r.body.trim()) errors.push(`${r.relFile}: empty rule`);
  for (const h of cat.hooks) {
    if (!exists(path.join(root, 'hooks', h.script))) errors.push(`hooks/registry.json: ${h.id} script missing (${h.script})`);
  }
  for (const [pname, p] of Object.entries({ ...profiles.profiles, ...profiles.packs })) {
    for (const r of p.rules || []) if (r !== '*' && !exists(path.join(root, 'rules', r))) errors.push(`profiles.json: ${pname} references missing rule pack "${r}"`);
    for (const h of p.hooks || []) if (h !== '*' && !cat.hooks.some((x) => x.id === h)) errors.push(`profiles.json: ${pname} references missing hook "${h}"`);
    for (const m of p.mcp || []) if (m !== '*' && !cat.mcp[m]) errors.push(`profiles.json: ${pname} references missing MCP server "${m}"`);
  }
  return { cat, errors, warns };
}

export function validate(args) {
  const root = path.resolve(args.dir || PKG_ROOT);
  const { cat, errors, warns } = validateCatalog(root);
  log.step(`Validated ${cat.agents.length} agents, ${cat.skills.length} skills, ${cat.commands.length} commands, ${cat.rules.length} rules, ${cat.hooks.length} hooks`);
  if (args.verbose) warns.forEach((w) => log.warn(w));
  else if (warns.length) log.warn(`${warns.length} warning(s) (use --verbose)`);
  errors.forEach((e) => log.err(e));
  if (errors.length) process.exitCode = 1;
  else log.ok('Catalog is valid.');
  return { errors, warns };
}

export function catalog(args) {
  const cat = loadCatalog(PKG_ROOT);
  const kinds = args.kind ? [args.kind] : ['agents', 'skills', 'commands'];
  const tag = args.tag;
  const q = (args._[1] || '').toLowerCase();
  for (const k of kinds) {
    const items = (cat[k] || []).filter((i) => (!tag || i.tags.includes(tag)) && (!q || `${i.name} ${i.description}`.toLowerCase().includes(q)));
    if (!items.length) continue;
    log.step(`${k} (${items.length})`);
    console.log(table(items.map((i) => [i.name, i.tags.join(','), i.description.slice(0, 90)]), ['name', 'tags', 'description']));
    console.log();
  }
  if (!args.kind && !tag && !q) {
    const p = loadProfiles();
    log.step('profiles');
    console.log(table(Object.entries(p.profiles).map(([n, v]) => [n, v.description])));
    log.step('packs');
    console.log(table(Object.entries(p.packs).map(([n, v]) => [n, v.description])));
  }
}

// ---------- trigger eval: which skill would a prompt pick, and which skills collide ----------
const STOP = new Set('a an the and or of to for in on with when use using this that it is are be your you any from into by as at not do does run'.split(' '));
const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, ''));

function tfidf(docs) {
  const df = new Map();
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const N = docs.length;
  return docs.map((d) => {
    const v = new Map();
    d.forEach((t) => v.set(t, (v.get(t) || 0) + 1));
    for (const [t, n] of v) v.set(t, n * Math.log(1 + N / (df.get(t) || 1)));
    return v;
  });
}
const cosine = (a, b) => {
  let dot = 0, na = 0, nb = 0;
  for (const [t, x] of a) { na += x * x; if (b.has(t)) dot += x * b.get(t); }
  for (const [, y] of b) nb += y * y;
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
};

export function evalTriggers(args) {
  const cat = loadCatalog(PKG_ROOT);
  const skills = cat.skills;
  const evalFiles = walk(path.join(PKG_ROOT, 'evals'), (f) => f.endsWith('.json'));
  const cases = evalFiles.flatMap((f) => readJSON(f, { cases: [] }).cases || []);
  const docs = [...skills.map((s) => tokens(`${s.name.replace(/-/g, ' ')} ${s.description}`)), ...cases.map((cs) => tokens(cs.prompt))];
  const vecs = tfidf(docs);
  const sv = vecs.slice(0, skills.length);
  const cv = vecs.slice(skills.length);

  let pass = 0;
  const rows = cases.map((cs, i) => {
    const ranked = skills.map((s, j) => [s.name, cosine(cv[i], sv[j])]).sort((a, b) => b[1] - a[1]);
    const top3 = ranked.slice(0, 3).map((r) => r[0]);
    const ok = top3.includes(cs.expect);
    if (ok) pass++;
    return [ok ? c.green('PASS') : c.red('FAIL'), cs.prompt.slice(0, 60), cs.expect, top3.join(', ')];
  });

  const threshold = Number(args.threshold || 0.55);
  const collisions = [];
  for (let i = 0; i < skills.length; i++) for (let j = i + 1; j < skills.length; j++) {
    const sim = cosine(sv[i], sv[j]);
    if (sim >= threshold) collisions.push([skills[i].name, skills[j].name, sim.toFixed(2)]);
  }
  collisions.sort((a, b) => b[2] - a[2]);

  if (args.json) return console.log(JSON.stringify({ pass, total: cases.length, collisions }, null, 2));
  if (cases.length) {
    log.step(`Trigger evals: ${pass}/${cases.length} expected skills in top 3`);
    console.log(table(rows, ['result', 'prompt', 'expected', 'top matches']));
  }
  console.log();
  log.step(`Description collisions (similarity ≥ ${threshold}): ${collisions.length}`);
  if (collisions.length) console.log(table(collisions.slice(0, 25), ['skill A', 'skill B', 'similarity']));
  if (cases.length && pass / cases.length < Number(args['min-pass'] || 0.8)) process.exitCode = 1;
  return { pass, total: cases.length, collisions };
}
