#!/usr/bin/env node
// Shared helpers for Saarthi hooks. Zero dependencies, Node 18+, works on macOS/Linux/Windows.
const fs = require('node:fs');
const path = require('node:path');

const harness = process.argv.includes('--harness') ? process.argv[process.argv.indexOf('--harness') + 1] : 'claude';

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || (input.workspace_roots && input.workspace_roots[0]) || process.cwd();
}

function stateDir(input, ...parts) {
  const dir = path.join(projectDir(input), '.saarthi', ...parts);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function config(input) {
  try {
    return JSON.parse(fs.readFileSync(path.join(projectDir(input), '.saarthi', 'config.json'), 'utf8'));
  } catch {
    return {};
  }
}

const TIERS = ['minimal', 'standard', 'strict'];
const tierArg = process.argv.includes('--tier') ? process.argv[process.argv.indexOf('--tier') + 1] : 'standard';

/**
 * A hook is skipped when it is disabled by id (config or env), or when its tier is above the active
 * hook profile (SAARTHI_HOOK_PROFILE or config.hookProfile; default "standard").
 */
function disabled(input, id) {
  const cfg = config(input);
  if ((cfg.disabledHooks || []).includes(id)) return true;
  if (process.env[`SAARTHI_DISABLE_${id.toUpperCase().replace(/-/g, '_')}`] === '1') return true;
  const profile = process.env.SAARTHI_HOOK_PROFILE || cfg.hookProfile || 'standard';
  const p = TIERS.indexOf(profile);
  const t = TIERS.indexOf(tierArg);
  return p >= 0 && t > p;
}

/** Block the action and explain why (fed back to the agent). */
function block(reason) {
  if (harness === 'cursor') {
    process.stdout.write(JSON.stringify({ permission: 'deny', userMessage: reason, agentMessage: reason }));
    process.exit(0);
  }
  process.stderr.write(`[Saarthi] ${reason}\n`);
  process.exit(2);
}

/** Non-blocking feedback for the agent after a tool ran. */
function feedback(msg) {
  if (harness === 'cursor') process.exit(0);
  process.stderr.write(`[Saarthi] ${msg}\n`);
  process.exit(2);
}

/** Add text to the agent's context (SessionStart / UserPromptSubmit). */
function addContext(text) {
  if (text && text.trim()) process.stdout.write(text.trim() + '\n');
  process.exit(0);
}

function allow() {
  if (harness === 'cursor') process.stdout.write(JSON.stringify({ permission: 'allow' }));
  process.exit(0);
}

function appendJSONL(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(obj) + '\n');
}

function filePathOf(input) {
  const ti = input.tool_input || {};
  return ti.file_path || ti.path || ti.notebook_path || input.file_path || '';
}

function contentOf(input) {
  const ti = input.tool_input || {};
  if (ti.content) return ti.content;
  if (ti.new_string) return ti.new_string;
  if (Array.isArray(ti.edits)) return ti.edits.map((e) => e.new_string || '').join('\n');
  if (Array.isArray(input.edits)) return input.edits.map((e) => e.new_string || '').join('\n');
  return '';
}

function commandOf(input) {
  return (input.tool_input && input.tool_input.command) || input.command || '';
}

module.exports = {
  harness,
  readInput,
  projectDir,
  stateDir,
  config,
  disabled,
  block,
  feedback,
  addContext,
  allow,
  appendJSONL,
  filePathOf,
  contentOf,
  commandOf,
};
