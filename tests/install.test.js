import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tmpProject, cli } from './helpers.js';
import { TARGETS } from '../src/targets/index.js';

const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');

test('install → doctor → uninstall leaves user files intact', () => {
  const dir = tmpProject({ 'CLAUDE.md': '# Mine\n\nKeep me.\n', '.claude/settings.json': { permissions: { allow: ['Read'] } } });
  let r = cli(['install', '--profile', 'standard', '--target', 'claude'], dir);
  assert.equal(r.code, 0, r.out);
  assert.match(read(dir, 'CLAUDE.md'), /Keep me/);
  assert.match(read(dir, 'CLAUDE.md'), /saarthi:rules:start/);
  const settings = JSON.parse(read(dir, '.claude/settings.json'));
  assert.deepEqual(settings.permissions.allow, ['Read']);
  assert.ok(settings.hooks.PreToolUse.length > 0);
  assert.ok(fs.existsSync(path.join(dir, '.claude/agents/planner.md')));
  assert.ok(fs.existsSync(path.join(dir, '.claude/skills/tdd-workflow/SKILL.md')));
  assert.ok(fs.existsSync(path.join(dir, '.saarthi/hooks/guard-bash.cjs')));

  r = cli(['doctor'], dir);
  assert.equal(r.code, 0, r.out);

  r = cli(['uninstall'], dir);
  assert.equal(r.code, 0, r.out);
  assert.equal(read(dir, 'CLAUDE.md').trim(), '# Mine\n\nKeep me.');
  const after = JSON.parse(read(dir, '.claude/settings.json'));
  assert.deepEqual(after, { permissions: { allow: ['Read'] } });
  assert.ok(!fs.existsSync(path.join(dir, '.claude/agents/planner.md')));
});

test('install is idempotent', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude'], dir);
  const first = read(dir, '.claude/settings.json');
  const r = cli(['install', '--target', 'claude'], dir);
  assert.match(r.out, /files written\s+0/);
  assert.equal(read(dir, '.claude/settings.json'), first);
});

test('user-modified files survive repair and uninstall unless --force', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude', '--profile', 'minimal'], dir);
  const f = path.join(dir, '.claude/agents/planner.md');
  fs.writeFileSync(f, 'my edits');
  let r = cli(['repair'], dir);
  assert.match(r.out, /skipped/);
  assert.equal(fs.readFileSync(f, 'utf8'), 'my edits');
  r = cli(['uninstall'], dir);
  assert.ok(fs.existsSync(f));
  assert.match(r.out, /Kept 1 file/);
});

test('downgrading the profile removes components no longer selected', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude', '--profile', 'standard'], dir);
  assert.ok(fs.existsSync(path.join(dir, '.claude/skills/unit-testing/SKILL.md')));
  cli(['install', '--target', 'claude', '--profile', 'minimal'], dir);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/skills/unit-testing/SKILL.md')));
  assert.ok(fs.existsSync(path.join(dir, '.claude/agents/planner.md')));
});

for (const target of Object.keys(TARGETS)) {
  test(`target ${target} installs and uninstalls cleanly`, () => {
    const dir = tmpProject();
    let r = cli(['install', '--target', target, '--profile', 'standard', '--pack', 'payments'], dir);
    assert.equal(r.code, 0, r.out);
    const manifest = JSON.parse(read(dir, '.saarthi/installed.json'));
    assert.ok(manifest.files.length > 0);
    for (const f of manifest.files.filter((e) => e.type.startsWith('json'))) JSON.parse(read(dir, f.path));
    r = cli(['uninstall', '--purge'], dir);
    assert.equal(r.code, 0, r.out);
    const left = fs.readdirSync(dir).filter((n) => n !== '.gitignore');
    assert.deepEqual(left, [], `left behind: ${left.join(', ')}`);
  });
}

test('setup --yes detects language packs from the project', () => {
  const dir = tmpProject({ 'package.json': { dependencies: { '@nestjs/core': '10', razorpay: '2' } } });
  const r = cli(['setup', '--yes', '--target', 'claude'], dir);
  assert.equal(r.code, 0, r.out);
  const m = JSON.parse(read(dir, '.saarthi/installed.json'));
  for (const p of ['typescript', 'nestjs', 'payments']) assert.ok(m.packs.includes(p), `missing pack ${p}`);
});

test('standard profile installs context modes and workflow playbooks into .saarthi', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude', '--profile', 'standard'], dir);
  assert.ok(fs.existsSync(path.join(dir, '.saarthi/contexts/review.md')));
  assert.ok(fs.existsSync(path.join(dir, '.saarthi/workflows/feature.md')));
  const show = cli(['workflow', 'show', 'feature'], dir);
  assert.match(show.out, /\/plan/);
  const minimal = tmpProject();
  cli(['install', '--target', 'claude', '--profile', 'minimal'], minimal);
  assert.ok(!fs.existsSync(path.join(minimal, '.saarthi/contexts')));
});

test('legacy shims install only with the legacy pack', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude', '--profile', 'standard'], dir);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/commands/checkpoint.md')));
  cli(['install', '--target', 'claude', '--profile', 'standard', '--pack', 'legacy'], dir);
  assert.ok(fs.existsSync(path.join(dir, '.claude/commands/checkpoint.md')));
});
