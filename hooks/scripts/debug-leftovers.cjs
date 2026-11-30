#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): flags debug statements left in source files.
const { readInput, contentOf, filePathOf, feedback, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'debug-leftovers')) process.exit(0);
const file = filePathOf(input);
const text = contentOf(input);
if (!text || /(test|spec|\.md$|scripts?\/|cli|bin\/|logger)/i.test(file)) process.exit(0);
const hits = [];
if (/\.(t|j)sx?$/.test(file) && /^\s*console\.(log|debug)\(/m.test(text)) hits.push('console.log');
if (/\.(t|j)sx?$/.test(file) && /^\s*debugger;?\s*$/m.test(text)) hits.push('debugger');
if (/\.py$/.test(file) && /^\s*(breakpoint\(\)|import pdb|pdb\.set_trace)/m.test(text)) hits.push('breakpoint/pdb');
if (/\.go$/.test(file) && /fmt\.Println\("DEBUG/.test(text)) hits.push('debug Println');
if (/\.rs$/.test(file) && /\bdbg!\(/.test(text)) hits.push('dbg!');
if (hits.length) feedback(`${file} contains ${hits.join(', ')}. Remove debug statements or use the project logger before finishing.`);
process.exit(0);
