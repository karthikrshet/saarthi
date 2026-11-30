#!/usr/bin/env node
/**
 * Prints catalog statistics and, with --write, refreshes the counts embedded in README files.
 * Counts live between markers like <!--count:skills-->149<!--/count--> so they never drift.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalog, loadProfiles } from '../src/lib/catalog.js';
import { TARGETS } from '../src/targets/index.js';
import { PKG_ROOT } from '../src/lib/util.js';

const cat = loadCatalog(PKG_ROOT);
const profiles = loadProfiles(PKG_ROOT);
const stats = {
  agents: cat.agents.length,
  skills: cat.skills.length,
  commands: cat.commands.filter((x) => !x.legacy).length,
  contexts: cat.contexts.length,
  workflows: cat.workflows.length,
  rules: cat.rules.length,
  'rule-packs': new Set(cat.rules.map((r) => r.pack)).size,
  hooks: cat.hooks.length,
  'mcp-servers': Object.keys(cat.mcp).length,
  harnesses: Object.keys(TARGETS).length,
  profiles: Object.keys(profiles.profiles).length,
  packs: Object.keys(profiles.packs).length,
};

if (!process.argv.includes('--write')) {
  console.log(JSON.stringify(stats, null, 2));
  process.exit(0);
}
const readmes = fs.readdirSync(PKG_ROOT).filter((f) => /^README(\.[a-z-]+)?\.md$/i.test(f));
for (const f of readmes) {
  const p = path.join(PKG_ROOT, f);
  const before = fs.readFileSync(p, 'utf8');
  const after = before.replace(/<!--count:([a-z-]+)-->[^<]*<!--\/count-->/g, (m, k) =>
    k in stats ? `<!--count:${k}-->${stats[k]}<!--/count-->` : m,
  );
  if (after !== before) {
    fs.writeFileSync(p, after);
    console.log(`updated counts in ${f}`);
  }
}
