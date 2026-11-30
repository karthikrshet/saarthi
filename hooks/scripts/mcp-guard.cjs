#!/usr/bin/env node
// PreToolUse(mcp__.*): blocks MCP tool calls whose arguments carry secrets or that target denied servers.
const { readInput, block, allow, disabled, config } = require('./_lib.cjs');
const input = readInput();
if (disabled(input, 'mcp-guard')) allow();
const tool = input.tool_name || '';
const args = JSON.stringify(input.tool_input || {});
const denied = config(input).deniedMcpServers || [];
const server = tool.split('__')[1];
if (server && denied.includes(server)) block(`MCP server "${server}" is denied in .saarthi/config.json.`);
if (/sk-ant-|sk-(proj-)?[A-Za-z0-9]{32}|gh[pousr]_[A-Za-z0-9]{30}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(args)) {
  block(`Refusing to send what looks like a secret to ${tool}. Remove credentials from the tool arguments.`);
}
allow();
