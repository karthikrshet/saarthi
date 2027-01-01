import path from 'node:path';
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { loadCatalog, loadProfiles, select } from '../lib/catalog.js';
import { TARGETS, detectTargets, sharedOps } from '../targets/index.js';
import { applyOps, loadManifest, saveManifest, newManifest } from '../lib/apply.js';
import { PKG_ROOT, c, log, list, homeDir, exists, readJSON, table } from '../lib/util.js';

export function resolveBase(args) {
  return args.scope === 'user' ? homeDir() : path.resolve(args.dir || process.cwd());
}

/** Detect language packs from project files. */
export function detectPacks(cwd) {
  const packs = new Set();
  const has = (f) => exists(path.join(cwd, f));
  if (has('package.json')) {
    packs.add('typescript');
    const pkg = readJSON(path.join(cwd, 'package.json'), {}) || {};
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (deps.react || deps.next || deps.vue || deps.svelte || deps['@angular/core']) packs.add('frontend');
    if (deps['@nestjs/core']) packs.add('nestjs');
    if (deps.razorpay || deps.stripe || deps['@paypal/checkout-server-sdk']) packs.add('payments');
    if (deps['@anthropic-ai/sdk'] || deps.openai || deps['@modelcontextprotocol/sdk'] || deps.langchain || deps.ai) packs.add('ai-agents');
  }
  if (has('pyproject.toml') || has('requirements.txt') || has('setup.py')) packs.add('python');
  if (has('go.mod')) packs.add('golang');
  if (has('Cargo.toml')) packs.add('rust');
  if (has('pom.xml') || has('build.gradle') || has('build.gradle.kts')) packs.add('java');
  if (has('Dockerfile') || has('docker-compose.yml') || has('.github/workflows') || has('terraform')) packs.add('devops');
  if (fs.existsSync(cwd) && fs.readdirSync(cwd).some((f) => f.endsWith('.ipynb'))) packs.add('data-ml');
  return [...packs];
}

export async function install(args, { quiet = false } = {}) {
  const base = resolveBase(args);
  const scope = args.scope === 'user' ? 'user' : 'project';
  const catalog = loadCatalog(PKG_ROOT);
  const profiles = loadProfiles(PKG_ROOT);
  const profile = args.profile || 'standard';
  const packs = list(args.pack || args.packs);
  let targets = list(args.target || args.targets);
  if (!targets.length) targets = detectTargets(base);
  if (!targets.length) targets = ['claude'];
  for (const t of targets) if (!TARGETS[t]) throw new Error(`Unknown target "${t}". Available: ${Object.keys(TARGETS).join(', ')}`);
  if (scope === 'user' && targets.some((t) => t !== 'claude'))
    throw new Error('--scope user is supported for the claude target only. Use project scope for other harnesses.');

  if (args.statusline && targets.includes('claude')) {
    const settingsPath = path.join(base, '.claude', 'settings.json');
    const existing = readJSON(settingsPath, {})?.statusLine;
    if (existing && !JSON.stringify(existing).includes('statusline.cjs') && !args.force) {
      log.warn('A status line is already configured in .claude/settings.json; keeping yours (use --force to replace it).');
      args = { ...args, statusline: false };
    }
  }
  const only = list(args.only);
  const sel = select(catalog, profiles, { profile, packs, only: only.length ? only : null });
  const previous = loadManifest(base);

  if (previous && previous.targets?.some((t) => targets.includes(t)) && !args.reinstall && !args.force && !quiet) {
    log.info(`Existing Saarthi install found (profile ${previous.profile}). Updating in place.`);
  }

  const ops = [];
  for (const t of targets)
    ops.push(...TARGETS[t].render(sel, { base, scope, catalogRoot: PKG_ROOT, statusline: Boolean(args.statusline) }));
  ops.push(...sharedOps(sel));

  const dryRun = Boolean(args['dry-run']);
  const { entries, report } = applyOps(ops, { base, dryRun, force: Boolean(args.force), previous });

  if (!dryRun) {
    // Remove files from a previous install that are no longer selected (profile downgrade etc).
    if (previous) {
      const keep = new Set(entries.map((e) => JSON.stringify([e.type, e.path, e.id, e.key])));
      const stale = (previous.files || []).filter((e) => !keep.has(JSON.stringify([e.type, e.path, e.id, e.key])) && e.type === 'file');
      if (stale.length) {
        const { removeEntries } = await import('../lib/apply.js');
        removeEntries(stale, { base });
      }
    }
    saveManifest(base, { ...newManifest({ profile, packs, targets, scope, entries, only }), statusline: Boolean(args.statusline) });
    ensureGitignore(base, scope);
  }

  if (!quiet) {
    console.log();
    log.step(`Saarthi ${dryRun ? 'dry run' : 'installed'} → ${base}`);
    console.log(
      table([
        ['profile', profile],
        ['packs', packs.join(', ') || c.dim('none')],
        ['targets', targets.map((t) => TARGETS[t].name).join(', ')],
        ['agents', sel.agents.length],
        ['skills', sel.skills.length],
        ['commands', sel.commands.length],
        ['rules', sel.rules.length],
        ['contexts / workflows', `${sel.contexts.length} / ${sel.workflows.length}`],
        ['hooks', sel.hooks.length],
        ['mcp servers', Object.keys(sel.mcp).length],
        ['files written', report.written],
        ['unchanged', report.unchanged],
      ]),
    );
    if (report.conflicts.length) {
      log.warn(`${report.conflicts.length} file(s) skipped because you edited them or they existed before Saarthi:`);
      report.conflicts.slice(0, 10).forEach((p) => console.log('   ', c.dim(p)));
      log.warn('Re-run with --force to overwrite.');
    }
    for (const t of targets) {
      const caps = TARGETS[t].capabilities;
      const limited = Object.entries(caps).filter(([, v]) => v !== 'native');
      if (limited.length) log.info(`${TARGETS[t].name} limits: ${limited.map(([k, v]) => `${k}=${v}`).join(', ')}`);
      if (TARGETS[t].bestEffort)
        log.warn(`${TARGETS[t].name}: file layout is best-effort — please report issues at https://github.com/karthikrshet/saarthi/issues`);
    }
    if (!dryRun) log.ok(`Next: run ${c.bold('saarthi doctor')} and ${c.bold('saarthi scan')}.`);
  }
  return { sel, report, base, targets };
}

function ensureGitignore(base, scope) {
  if (scope === 'user') return;
  const gi = path.join(base, '.gitignore');
  const lines = ['.saarthi/memory/', '.saarthi/cache/'];
  const cur = exists(gi) ? fs.readFileSync(gi, 'utf8') : '';
  const missing = lines.filter((l) => !cur.split(/\r?\n/).includes(l));
  if (!missing.length) return;
  fs.writeFileSync(gi, cur.replace(/\s*$/, '') + (cur ? '\n' : '') + '\n# Saarthi local state\n' + missing.join('\n') + '\n');
}

export async function setup(args) {
  const base = resolveBase(args);
  const profiles = loadProfiles(PKG_ROOT);
  const detectedTargets = detectTargets(base);
  const detectedPacks = detectPacks(base);

  if (args.yes || !process.stdin.isTTY) {
    return install({
      ...args,
      profile: args.profile || 'standard',
      pack: args.pack || detectedPacks.join(','),
      target: args.target || detectedTargets.join(',') || 'claude',
    });
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(c.bold('\nSaarthi setup\n'));
  console.log(c.dim(`Project: ${base}\n`));

  const profNames = Object.keys(profiles.profiles);
  profNames.forEach((p, i) => console.log(`  ${i + 1}. ${c.bold(p.padEnd(10))} ${c.dim(profiles.profiles[p].description)}`));
  const pAns = (await rl.question(`\nProfile [standard]: `)).trim();
  const profile = profNames[Number(pAns) - 1] || (profNames.includes(pAns) ? pAns : 'standard');

  console.log(`\nAvailable packs: ${Object.keys(profiles.packs).join(', ')}`);
  const packAns = (await rl.question(`Packs [${detectedPacks.join(',') || 'none'}]: `)).trim();
  const pack = packAns || detectedPacks.join(',');

  console.log(`\nTargets: ${Object.keys(TARGETS).join(', ')}`);
  const tAns = (await rl.question(`Targets [${detectedTargets.join(',') || 'claude'}]: `)).trim();
  const target = tAns || detectedTargets.join(',') || 'claude';

  const ok = (await rl.question(`\nInstall profile=${profile} packs=${pack || 'none'} targets=${target}? [Y/n] `)).trim().toLowerCase();
  rl.close();
  if (ok === 'n' || ok === 'no') return log.warn('Cancelled.');
  return install({ ...args, profile, pack, target });
}
