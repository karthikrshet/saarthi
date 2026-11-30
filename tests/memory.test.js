import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tmpProject, cli } from './helpers.js';

test('memory add, reinforce, promote and forget', () => {
  const dir = tmpProject();
  cli(['memory', 'add', 'Use', 'zod', 'for', 'validation'], dir);
  cli(['memory', 'add', 'use zod for validation'], dir);
  const list = cli(['memory', 'list'], dir).out;
  assert.match(list, /Use zod for validation/);
  const inst = fs
    .readFileSync(path.join(dir, '.saarthi/memory/instincts.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(inst.length, 1);
  assert.ok(inst[0].confidence >= 0.8);
  cli(['memory', 'promote'], dir);
  assert.match(fs.readFileSync(path.join(dir, '.claude/skills/project-instincts/SKILL.md'), 'utf8'), /Use zod for validation/);
  cli(['memory', 'forget', inst[0].id], dir);
  assert.equal(fs.readFileSync(path.join(dir, '.saarthi/memory/instincts.jsonl'), 'utf8').trim(), '');
});
