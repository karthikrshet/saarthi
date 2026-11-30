import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { install, resolveBase } from './install.js';
import { loadManifest, removeEntries, manifestPath } from '../lib/apply.js';
import { c, log, sha256, exists, readText, table, homeDir, PKG, STATE_DIR } from '../lib/util.js';

export function listInstalled(args) {
  const base = resolveBase(args);
  const m = loadManifest(base);
  if (!m) return log.warn(`No Saarthi install found in ${base}`);
  if (args.json) return console.log(JSON.stringify(m, null, 2));
  log.step(`Saarthi ${m.version} — installed ${m.installedAt}`);
  console.log(
    table([
      ['profile', m.profile],
      ['packs', (m.packs || []).join(', ') || '-'],
      ['targets', (m.targets || []).join(', ')],
      ['scope', m.scope],
      ['tracked entries', m.files.length],
    ]),
  );
  if (args.files) {
    console.log();
    console.log(
      table(
        m.files.map((f) => [f.type, f.path, f.id || f.key || (f.pointer || []).join('/') || '']),
        ['type', 'path', 'ref'],
      ),
    );
  }
}

export function doctor(args) {
  const base = resolveBase(args);
  const problems = [];
  const warnings = [];
  const okLines = [];

  const major = Number(process.versions.node.split('.')[0]);
  if (major < 18) problems.push(`Node ${process.versions.node} is too old (need 18+)`);
  else okLines.push(`Node ${process.versions.node}`);

  for (const [bin, label] of [
    ['git', 'git'],
    ['claude', 'Claude Code CLI'],
    ['codex', 'Codex CLI'],
    ['gemini', 'Gemini CLI'],
    ['opencode', 'OpenCode'],
  ]) {
    try {
      const v = execSync(`${bin} --version`, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 })
        .toString()
        .trim()
        .split('\n')[0];
      okLines.push(`${label}: ${v}`);
    } catch {
      if (bin === 'git') warnings.push('git not found (needed for plugin installs and session summaries)');
    }
  }

  const m = loadManifest(base);
  if (!m) {
    warnings.push(`No Saarthi install in ${base}. Run \`saarthi setup\`.`);
  } else {
    if (m.version !== PKG.version)
      warnings.push(`Installed with Saarthi ${m.version}; this CLI is ${PKG.version}. Run \`saarthi repair\` to update.`);
    let missing = 0;
    let modified = 0;
    for (const f of m.files) {
      const abs = path.join(base, f.path);
      if (f.type === 'file') {
        if (!exists(abs)) {
          missing++;
          if (args.verbose) problems.push(`missing: ${f.path}`);
        } else if (sha256(fs.readFileSync(abs)) !== f.sha256) {
          modified++;
          if (args.verbose) warnings.push(`modified: ${f.path}`);
        }
      } else if (f.type.startsWith('json')) {
        try {
          JSON.parse(readText(abs, '{}'));
        } catch {
          problems.push(`invalid JSON: ${f.path}`);
        }
      } else if (f.type === 'block') {
        const t = readText(abs, '');
        if (!t.includes(`saarthi:${f.id}:start`)) problems.push(`managed block "${f.id}" missing from ${f.path}`);
      }
    }
    if (missing) problems.push(`${missing} installed file(s) missing — run \`saarthi repair\``);
    if (modified) warnings.push(`${modified} installed file(s) modified locally (kept on repair unless --force)`);
    if (!missing) okLines.push(`${m.files.length} tracked entries present`);

    // Duplicate detection: the same skill/agent installed at user and project scope causes double loading.
    if (m.scope === 'project' && m.targets.includes('claude')) {
      const userClaude = path.join(homeDir(), '.claude');
      for (const kind of ['skills', 'agents', 'commands']) {
        const proj = path.join(base, '.claude', kind);
        const user = path.join(userClaude, kind);
        if (!exists(proj) || !exists(user)) continue;
        const dupes = fs.readdirSync(proj).filter((n) => exists(path.join(user, n)));
        if (dupes.length)
          warnings.push(`${dupes.length} ${kind} exist at both user and project scope (e.g. ${dupes[0]}). Don't stack install methods.`);
      }
      const plugin = path.join(userClaude, 'plugins');
      if (exists(plugin) && fs.readdirSync(plugin).some((n) => n.includes('saarthi')))
        warnings.push('Saarthi is also installed as a Claude plugin. Use either the plugin or the project installer, not both.');
    }
  }

  console.log();
  log.step('Saarthi doctor');
  okLines.forEach((l) => log.ok(l));
  warnings.forEach((l) => log.warn(l));
  problems.forEach((l) => log.err(l));
  console.log();
  if (problems.length) {
    log.err(`${problems.length} problem(s) found.`);
    process.exitCode = 1;
  } else log.ok(warnings.length ? 'Healthy, with warnings.' : 'All good.');
  return { problems, warnings };
}

export async function repair(args) {
  const base = resolveBase(args);
  const m = loadManifest(base);
  if (!m) throw new Error(`Nothing to repair: no Saarthi install in ${base}`);
  log.info(`Re-applying profile=${m.profile} packs=${(m.packs || []).join(',') || '-'} targets=${m.targets.join(',')}`);
  return install({
    ...args,
    profile: m.profile,
    pack: (m.packs || []).join(','),
    target: m.targets.join(','),
    scope: m.scope,
    only: (m.only || []).join(',') || undefined,
    statusline: m.statusline,
  });
}

export function uninstall(args) {
  const base = resolveBase(args);
  const m = loadManifest(base);
  if (!m) return log.warn(`No Saarthi install in ${base}`);
  const report = removeEntries(m.files, { base, force: Boolean(args.force), dryRun: Boolean(args['dry-run']) });
  if (!args['dry-run']) {
    fs.rmSync(manifestPath(base), { force: true });
    const hooksDir = path.join(base, STATE_DIR, 'hooks');
    if (exists(hooksDir) && !fs.readdirSync(hooksDir).length) fs.rmSync(hooksDir, { recursive: true });
    if (args.purge) fs.rmSync(path.join(base, STATE_DIR), { recursive: true, force: true });
  }
  log.ok(`Removed ${report.removed} entries${args['dry-run'] ? ' (dry run)' : ''}.`);
  if (report.kept.length) {
    log.warn(`Kept ${report.kept.length} file(s) you modified (use --force to delete):`);
    report.kept.slice(0, 10).forEach((p) => console.log('   ', c.dim(p)));
  }
  if (!args.purge) log.info(`Memory and session data kept in ${STATE_DIR}/memory (use --purge to delete).`);
}
