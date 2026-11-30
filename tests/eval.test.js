import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpProject, cli } from './helpers.js';

test('skill trigger evals meet the pass threshold', () => {
  const r = cli(['eval', '--json'], tmpProject());
  const j = JSON.parse(r.out);
  assert.ok(j.total >= 20, `need at least 20 eval cases, have ${j.total}`);
  assert.ok(j.pass / j.total >= 0.8, `pass rate ${j.pass}/${j.total}`);
});
