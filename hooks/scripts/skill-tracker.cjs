#!/usr/bin/env node
// PostToolUse(Skill): records which skills are actually used, for `saarthi skills stats`.
const path = require('node:path');
const { readInput, stateDir, appendJSONL, disabled } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'skill-tracker')) process.exit(0);
const ti = input.tool_input || {};
const skill = ti.skill || ti.name || ti.command;
if (!skill) process.exit(0);
appendJSONL(path.join(stateDir(input, 'cache'), 'skills.jsonl'), {
  skill: String(skill).replace(/^.*:/, ''),
  at: new Date().toISOString(),
  session: input.session_id,
});
process.exit(0);
