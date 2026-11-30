/**
 * Context modes and workflow playbooks: `saarthi context list|show <mode>` and `saarthi workflow list|show <name>`.
 * Reads the project's installed copies in .saarthi/ first so local edits win, then falls back to the package.
 */
import path from 'node:path';
import { loadCatalog } from '../lib/catalog.js';
import { c, log, table, readText, parseFrontmatter, walk, STATE_DIR, PKG_ROOT } from '../lib/util.js';
import { resolveBase } from './install.js';

function collect(kind, base) {
  const local = walk(path.join(base, STATE_DIR, kind), (f) => f.endsWith('.md')).map((f) => {
    const text = readText(f, '');
    const { meta, body } = parseFrontmatter(text);
    return { name: meta.name || path.basename(f, '.md'), description: meta.description || '', body, source: 'project' };
  });
  const names = new Set(local.map((x) => x.name));
  const pkg = loadCatalog(PKG_ROOT)
    [kind].filter((x) => !names.has(x.name))
    .map((x) => ({ ...x, source: 'saarthi' }));
  return [...local, ...pkg].sort((a, b) => a.name.localeCompare(b.name));
}

function run(kind, label, args) {
  const base = resolveBase(args);
  const items = collect(kind, base);
  const sub = args._[1] || 'list';
  if (sub === 'list') {
    log.step(`${label} (${items.length})`);
    return console.log(
      table(
        items.map((x) => [x.name, x.description, c.dim(x.source)]),
        ['name', 'description', 'source'],
      ),
    );
  }
  if (sub === 'show') {
    const name = args._[2];
    const it = items.find((x) => x.name === name);
    if (!it) throw new Error(`Unknown ${kind.slice(0, -1)} "${name}". Try: ${items.map((x) => x.name).join(', ')}`);
    return console.log(it.body.trim());
  }
  throw new Error(`Usage: saarthi ${kind === 'contexts' ? 'context' : 'workflow'} list | show <name>`);
}

export const contextCmd = (args) => run('contexts', 'Context modes', args);
export const workflowCmd = (args) => run('workflows', 'Workflow playbooks', args);
