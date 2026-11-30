import { test } from 'node:test';
import { ROOT } from './helpers.js';
import assert from 'node:assert/strict';
import { loadCatalog, loadProfiles, select } from '../src/lib/catalog.js';
import { validateCatalog } from '../src/commands/authoring.js';

test('bundled catalog validates with no errors', () => {
  const { errors } = validateCatalog();
  assert.deepEqual(errors, []);
});

test('catalog has the expected breadth', () => {
  const cat = loadCatalog();
  assert.ok(cat.agents.length >= 60, `agents: ${cat.agents.length}`);
  assert.ok(cat.skills.length >= 140, `skills: ${cat.skills.length}`);
  assert.ok(cat.commands.length >= 80, `commands: ${cat.commands.length}`);
  assert.ok(cat.hooks.length >= 12);
});

test('profiles grow monotonically: minimal ⊂ standard ⊂ full', () => {
  const cat = loadCatalog();
  const p = loadProfiles();
  const n = (profile) => {
    const s = select(cat, p, { profile });
    return s.agents.length + s.skills.length + s.commands.length + s.hooks.length;
  };
  assert.ok(n('minimal') < n('standard'));
  assert.ok(n('standard') < n('full'));
});

test('packs add their tagged components', () => {
  const cat = loadCatalog();
  const p = loadProfiles();
  const base = select(cat, p, { profile: 'standard' });
  const withPay = select(cat, p, { profile: 'standard', packs: ['payments'] });
  assert.ok(withPay.agents.some((a) => a.name === 'payments-integrator'));
  assert.ok(!base.agents.some((a) => a.name === 'payments-integrator'));
  assert.ok(withPay.rules.some((r) => r.pack === 'payments'));
});

test('unknown profile and pack fail loudly', () => {
  const cat = loadCatalog();
  const p = loadProfiles();
  assert.throws(() => select(cat, p, { profile: 'nope' }), /Unknown profile/);
  assert.throws(() => select(cat, p, { profile: 'standard', packs: ['nope'] }), /Unknown pack/);
});

test('generated plugin manifests are in sync with the source', async () => {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, ['scripts/build-plugins.js', '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
