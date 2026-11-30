#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): protects lockfiles, env files, migrations already applied, and generated code.
const path = require('node:path');
const { readInput, filePathOf, block, allow, disabled, config } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'protect-files')) allow();
const file = filePathOf(input).split(path.sep).join('/');
if (!file) allow();
const DEFAULT = [
  [/(^|\/)\.env(\.(?!example)[^/]*)?$/, 'environment file with secrets'],
  [
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|Cargo\.lock|go\.sum)$/,
    'lockfile — change it with the package manager',
  ],
  [/(^|\/)\.git\//, 'git internals'],
  [/(^|\/)(dist|build|\.next|node_modules)\//, 'build output / dependencies'],
  [/(^|\/)\.saarthi\/hooks\//, 'Saarthi hook scripts (edit the source and run `saarthi repair`)'],
];
const extra = (config(input).protectedPaths || []).map((p) => [new RegExp(p), 'protected by .saarthi/config.json']);
for (const [re, why] of [...DEFAULT, ...extra]) if (re.test(file)) block(`Edit blocked: ${file} is a ${why}.`);
allow();
