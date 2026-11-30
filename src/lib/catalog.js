import fs from 'node:fs';
import path from 'node:path';
import { PKG_ROOT, exists, readText, readJSON, parseFrontmatter, walk } from './util.js';

/**
 * Loads every component from the package (or another root) into a single catalog.
 * Kinds: agent, skill, command, rule, hook, mcp.
 */
export function loadCatalog(root = PKG_ROOT) {
  const catalog = { root, agents: [], skills: [], commands: [], rules: [], hooks: [], mcp: {}, contexts: [], workflows: [] };

  for (const file of listMd(path.join(root, 'agents'))) {
    catalog.agents.push(item('agent', file, root));
  }

  const skillsDir = path.join(root, 'skills');
  if (exists(skillsDir)) {
    for (const name of fs.readdirSync(skillsDir).sort()) {
      const skillFile = path.join(skillsDir, name, 'SKILL.md');
      if (!exists(skillFile)) continue;
      const it = item('skill', skillFile, root);
      it.dir = path.join(skillsDir, name);
      it.assets = walk(it.dir, (f) => f !== skillFile).map((f) => path.relative(it.dir, f));
      catalog.skills.push(it);
    }
  }

  for (const file of listMd(path.join(root, 'commands'))) {
    catalog.commands.push(item('command', file, root));
  }
  // Aliases for renamed commands; tagged `legacy` so only the full profile (or the legacy pack) installs them.
  for (const file of listMd(path.join(root, 'legacy-command-shims'))) {
    const it = item('command', file, root);
    it.legacy = true;
    catalog.commands.push(it);
  }
  for (const file of listMd(path.join(root, 'contexts'))) catalog.contexts.push(item('context', file, root));
  for (const file of listMd(path.join(root, 'workflows'))) catalog.workflows.push(item('workflow', file, root));

  const rulesDir = path.join(root, 'rules');
  if (exists(rulesDir)) {
    for (const pack of fs.readdirSync(rulesDir).sort()) {
      for (const file of listMd(path.join(rulesDir, pack))) {
        const it = item('rule', file, root);
        it.pack = pack;
        it.id = `${pack}-${it.name}`;
        catalog.rules.push(it);
      }
    }
  }

  const hooksManifest = readJSON(path.join(root, 'hooks', 'registry.json'), { hooks: [] });
  catalog.hooks = hooksManifest.hooks || [];

  const mcpDir = path.join(root, 'mcp-configs');
  if (exists(mcpDir)) {
    for (const f of fs
      .readdirSync(mcpDir)
      .filter((f) => f.endsWith('.json'))
      .sort()) {
      const cfg = readJSON(path.join(mcpDir, f), {});
      Object.assign(catalog.mcp, cfg.servers || {});
    }
  }
  return catalog;
}

function listMd(dir) {
  if (!exists(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort()
    .map((f) => path.join(dir, f));
}

function item(kind, file, root) {
  const text = readText(file);
  const { meta, body } = parseFrontmatter(text);
  const name = meta.name || path.basename(kind === 'skill' ? path.dirname(file) : file, '.md');
  const tags = Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [];
  return { kind, name, id: name, description: meta.description || '', tags, meta, body, text, file, relFile: path.relative(root, file) };
}

/** Resolve a profile + packs into the concrete set of components to install. */
export function select(catalog, profiles, { profile = 'standard', packs = [], only = null } = {}) {
  const prof = profiles.profiles[profile];
  if (!prof) throw new Error(`Unknown profile "${profile}". Available: ${Object.keys(profiles.profiles).join(', ')}`);
  const tagSet = new Set(prof.tags || []);
  const rulePacks = new Set(prof.rules || []);
  const hookIds = new Set(prof.hooks || []);
  const mcpIds = new Set(prof.mcp || []);
  for (const p of packs) {
    const pack = profiles.packs[p];
    if (!pack) throw new Error(`Unknown pack "${p}". Available: ${Object.keys(profiles.packs).join(', ')}`);
    (pack.tags || []).forEach((t) => tagSet.add(t));
    (pack.rules || []).forEach((r) => rulePacks.add(r));
    (pack.hooks || []).forEach((h) => hookIds.add(h));
    (pack.mcp || []).forEach((m) => mcpIds.add(m));
  }
  const all = tagSet.has('*');
  const match = (it) => all || it.tags.some((t) => tagSet.has(t));
  const kinds = only ? new Set(only) : null;
  const want = (k) => !kinds || kinds.has(k);
  return {
    agents: want('agents') ? catalog.agents.filter(match) : [],
    skills: want('skills') ? catalog.skills.filter(match) : [],
    commands: want('commands') ? catalog.commands.filter(match) : [],
    rules: want('rules') ? catalog.rules.filter((r) => all || rulePacks.has(r.pack)) : [],
    hooks: want('hooks') ? catalog.hooks.filter((h) => hookIds.has('*') || hookIds.has(h.id)) : [],
    contexts: want('contexts') && (prof.contexts || packs.some((p) => profiles.packs[p].contexts)) ? catalog.contexts : [],
    workflows: want('workflows') && (prof.workflows || packs.some((p) => profiles.packs[p].workflows)) ? catalog.workflows : [],
    mcp: want('mcp') ? Object.fromEntries(Object.entries(catalog.mcp).filter(([id]) => mcpIds.has('*') || mcpIds.has(id))) : {},
  };
}

export function loadProfiles(root = PKG_ROOT) {
  return readJSON(path.join(root, 'manifests', 'profiles.json'));
}
