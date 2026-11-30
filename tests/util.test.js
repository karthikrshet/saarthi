import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, stringifyFrontmatter, upsertBlock, removeBlock, parseArgs } from '../src/lib/util.js';

test('frontmatter round-trips scalars, quoted strings and inline lists', () => {
  const text = stringifyFrontmatter({ name: 'x', description: 'Use when: a, b', tags: ['core', 'testing'], n: 3, flag: true }, 'Body\n');
  const { meta, body } = parseFrontmatter(text);
  assert.deepEqual(meta, { name: 'x', description: 'Use when: a, b', tags: ['core', 'testing'], n: 3, flag: true });
  assert.equal(body, 'Body\n');
});

test('frontmatter parses block lists', () => {
  const { meta } = parseFrontmatter('---\ntags:\n  - a\n  - b\n---\nx');
  assert.deepEqual(meta.tags, ['a', 'b']);
});

test('managed blocks are idempotent and removable without touching user text', () => {
  const user = '# My project\n\nMy own notes.\n';
  const once = upsertBlock(user, 'rules', 'A');
  const twice = upsertBlock(once, 'rules', 'B');
  assert.match(twice, /My own notes/);
  assert.equal((twice.match(/saarthi:rules:start/g) || []).length, 1);
  assert.match(twice, /\nB\n/);
  const removed = removeBlock(twice, 'rules');
  assert.equal(removed.trim(), user.trim());
});

test('parseArgs handles flags, values and positionals', () => {
  assert.deepEqual(parseArgs(['install', '--profile', 'full', '--pack=a,b', '--dry-run']), {
    _: ['install'],
    profile: 'full',
    pack: 'a,b',
    'dry-run': true,
  });
});
