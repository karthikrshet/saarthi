#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): stops the agent from "fixing" errors by weakening linters, type checkers or tests.
const path = require('node:path');
const { readInput, contentOf, filePathOf, block, allow, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'config-protection')) allow();
const file = filePathOf(input);
const text = contentOf(input);
if (!file || !text) allow();
const base = path.basename(file);

const CONFIG =
  /^(tsconfig.*\.json|\.eslintrc.*|eslint\.config\.[cm]?[jt]s|biome\.jsonc?|pyproject\.toml|ruff\.toml|setup\.cfg|mypy\.ini|\.golangci\.ya?ml|clippy\.toml|jest\.config\.[cm]?[jt]s|vitest\.config\.[cm]?[jt]s|\.coveragerc|phpstan\.neon)$/;
const WEAKEN = [
  [/"strict"\s*:\s*false/, 'turns off TypeScript strict mode'],
  [/"(noImplicitAny|strictNullChecks|noUncheckedIndexedAccess)"\s*:\s*false/, 'disables a TypeScript strictness flag'],
  [/['"][\w@/-]+['"]\s*:\s*['"]?(off|0)['"]?/, 'turns an ESLint rule off'],
  [/(ignore_errors\s*=\s*true|disallow_untyped_defs\s*=\s*false|strict\s*=\s*false)/i, 'weakens the Python type checker'],
  [/(fail_under|coverageThreshold|thresholds)[\s\S]{0,80}?\b0\b/, 'lowers the coverage threshold to zero'],
];
const SOURCE_SUPPRESS = [
  [/^\s*\/\*\s*eslint-disable\s*\*\//m, 'disables ESLint for a whole file'],
  [/^\s*\/\/\s*@ts-nocheck/m, 'turns off type checking for a whole file'],
  [/^\s*#\s*type:\s*ignore\s*$/m, 'ignores type errors for a whole file'],
  [/^\s*(it|test|describe)\.skip\(/m, 'skips tests'],
  [/^\s*@pytest\.mark\.skip\b(?!\(reason)/m, 'skips tests without a reason'],
];

if (CONFIG.test(base)) {
  for (const [re, why] of WEAKEN)
    if (why && re.test(text))
      block(
        `${base}: this edit ${why}. Fix the underlying errors instead of loosening the config. If this is a deliberate project decision, ask the user to confirm and disable the config-protection hook for this change.`,
      );
}
for (const [re, why] of SOURCE_SUPPRESS) {
  if (re.test(text)) block(`${base}: this edit ${why}. Fix the cause, or scope the suppression to one line with a reason.`);
}
allow();
