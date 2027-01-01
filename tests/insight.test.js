import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tmpProject, cli } from './helpers.js';

test('budget reports per-harness totals', () => {
  const dir = tmpProject();
  cli(['install', '--target', 'claude,cursor'], dir);
  const r = cli(['budget', '--json'], dir);
  const j = JSON.parse(r.out);
  const names = j.harnesses.map((h) => h.harness).sort();
  assert.deepEqual(names, ['claude', 'cursor']);
  for (const h of j.harnesses) assert.ok(h.total > 0);
});

test('cost aggregates usage from transcripts with cache pricing', () => {
  const dir = tmpProject();
  const proj = path.join(dir, 'transcripts', 'proj-a');
  fs.mkdirSync(proj, { recursive: true });
  const now = new Date().toISOString();
  fs.writeFileSync(
    path.join(proj, 's.jsonl'),
    [
      { timestamp: now, message: { model: 'claude-sonnet-x', usage: { input_tokens: 1_000_000, output_tokens: 0 } } },
      {
        timestamp: now,
        message: { model: 'claude-sonnet-x', usage: { input_tokens: 0, output_tokens: 1_000_000, cache_read_input_tokens: 1_000_000 } },
      },
    ]
      .map((e) => JSON.stringify(e))
      .join('\n'),
  );
  const r = cli(['cost', '--transcripts', path.join(dir, 'transcripts'), '--by', 'model', '--json'], dir);
  const j = JSON.parse(r.out);
  assert.equal(j.total.calls, 2);
  assert.equal(Number(j.total.cost.toFixed(2)), 3 + 15 + 0.3);
});

test('every install target has a context-budget layout', async () => {
  const { TARGETS } = await import('../src/targets/index.js');
  for (const id of Object.keys(TARGETS)) {
    const dir = tmpProject();
    cli(['install', '--target', id], dir);
    const r = cli(['budget', '--json', '--harness', id], dir);
    assert.equal(r.code, 0, `${id}: ${r.out}`);
  }
});
