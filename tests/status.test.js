import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpProject, cli } from './helpers.js';

test('status summarises an install', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude'], dir);
  const j = JSON.parse(cli(['status', '--json'], dir).out);
  assert.match(j.install, /standard · claude/);
  assert.match(j.health, /all tracked files present/);
  assert.match(j.shield, /^[A-F] /);
});

test('hooks enable/disable/profile write project config', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude'], dir);
  cli(['hooks', 'disable', 'format-on-edit'], dir);
  cli(['hooks', 'profile', 'minimal'], dir);
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, '.saarthi/config.json'), 'utf8'));
  assert.deepEqual(cfg.disabledHooks, ['format-on-edit']);
  assert.equal(cfg.hookProfile, 'minimal');
  assert.match(cli(['hooks', 'list'], dir).out, /format-on-edit\s+standard\s+disabled/);
  assert.equal(cli(['hooks', 'disable', 'nope'], dir).code, 1);
});

test('skills stats separates used from unused skills', () => {
  const dir = tmpProject({ '.saarthi/cache/skills.jsonl': JSON.stringify({ skill: 'tdd-workflow', at: new Date().toISOString() }) + '\n' });
  cli(['install', '--target', 'claude'], dir);
  const j = JSON.parse(cli(['skills', 'stats', '--json'], dir).out);
  assert.equal(j.used['tdd-workflow'], 1);
  assert.ok(!j.unused.includes('tdd-workflow'));
  assert.ok(j.unused.length > 10);
});

test('status line is opt-in, never replaces a user status line, and uninstalls cleanly', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude', '--statusline'], dir);
  const settings = () => JSON.parse(fs.readFileSync(path.join(dir, '.claude/settings.json'), 'utf8'));
  assert.match(settings().statusLine.command, /statusline\.cjs/);
  const out = spawnSync(process.execPath, [path.join(dir, '.saarthi/hooks/statusline.cjs')], {
    input: JSON.stringify({ model: { display_name: 'Opus' }, workspace: { current_dir: dir }, cost: { total_cost_usd: 0.5 } }),
    encoding: 'utf8',
  }).stdout;
  assert.match(out, /^Opus · .+ · \$0\.50$/);
  cli(['uninstall'], dir);
  assert.equal(fs.existsSync(path.join(dir, '.claude/settings.json')) ? settings().statusLine : undefined, undefined);

  const mine = tmpProject({ '.claude/settings.json': { statusLine: { type: 'command', command: 'my-line' } } });
  cli(['install', '--target', 'claude', '--statusline'], mine);
  assert.equal(JSON.parse(fs.readFileSync(path.join(mine, '.claude/settings.json'), 'utf8')).statusLine.command, 'my-line');
});
