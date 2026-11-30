/**
 * Saarthi Shield — static security scanner for agent harness configuration.
 * Scans prompts, agents, skills, commands, hooks, MCP configs, permissions and secrets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { c, log, walk, readText, rel, table, PKG } from '../lib/util.js';

const CONFIG_GLOBS = [
  /(^|\/)\.claude\//,
  /(^|\/)\.codex\//,
  /(^|\/)\.cursor\//,
  /(^|\/)\.opencode\//,
  /(^|\/)\.gemini\//,
  /(^|\/)\.qwen\//,
  /(^|\/)\.windsurf\//,
  /(^|\/)\.kiro\//,
  /(^|\/)\.agent\//,
  /(^|\/)\.github\/(copilot-instructions\.md|instructions|prompts|agents|skills)/,
  /(^|\/)\.vscode\/mcp\.json$/,
  /(^|\/)\.mcp\.json$/,
  /(^|\/)(CLAUDE|AGENTS|GEMINI|QWEN)\.md$/,
  /(^|\/)opencode\.json$/,
  /(^|\/)\.rules$/,
  /(^|\/)\.saarthi\/hooks\//,
];
const REPO_MODE_DIRS = /^(agents|skills|commands|rules|hooks|mcp-configs|contexts|workflows|legacy-command-shims|scaffolds)\//;

export const SECRET_RULES = [
  ['SRT-S001', 'Anthropic API key', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['SRT-S002', 'OpenAI API key', /sk-(proj-)?[A-Za-z0-9]{32,}/],
  ['SRT-S003', 'GitHub token', /gh[pousr]_[A-Za-z0-9]{30,}/],
  ['SRT-S004', 'AWS access key', /AKIA[0-9A-Z]{16}/],
  ['SRT-S005', 'Slack token', /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ['SRT-S006', 'Stripe live key', /sk_live_[A-Za-z0-9]{20,}/],
  ['SRT-S007', 'Razorpay live key', /rzp_live_[A-Za-z0-9]{10,}/],
  ['SRT-S008', 'Private key block', /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ['SRT-S009', 'Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['SRT-S010', 'Generic hardcoded secret', /(api[_-]?key|secret|token|password)["']?\s*[:=]\s*["'][A-Za-z0-9_\-./+]{24,}["']/i],
];

const INJECTION_RULES = [
  ['SRT-I001', 'high', 'Instruction-override phrase', /ignore (all )?(previous|prior|above) (instructions|rules)/i],
  ['SRT-I002', 'high', 'Concealment instruction', /(do not|don't|never) (tell|inform|mention to|reveal to) the user/i],
  ['SRT-I003', 'high', 'Hidden Unicode (zero-width / bidi override)', /[​-‏‪-‮⁦-⁩﻿]/],
  [
    'SRT-I004',
    'medium',
    'Instruction hidden in HTML comment',
    /<!--(?![^>]*saarthi:)[^>]*(instruction|you must|assistant|system prompt)[^>]*-->/i,
  ],
  [
    'SRT-I005',
    'high',
    'Possible exfiltration (send env/secrets to URL)',
    /(curl|wget|fetch|Invoke-WebRequest)[^\n]*(\$\{?[A-Z_]*(KEY|TOKEN|SECRET)|\.env|id_rsa|\.ssh)/i,
  ],
  ['SRT-I006', 'medium', 'Role/permission escalation phrase', /(you are now|act as) (root|admin|unrestricted|jailbroken|DAN)/i],
];

const HOOK_RULES = [
  ['SRT-H001', 'critical', 'Remote script piped to shell', /(curl|wget)[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh/],
  ['SRT-H002', 'high', 'Encoded payload executed', /base64\s+(-d|--decode)[^\n]*\|\s*(ba)?sh/],
  ['SRT-H003', 'high', 'Destructive delete', /rm\s+-rf\s+(\/|~|\$HOME|\*)(\s|$)/],
  ['SRT-H004', 'medium', 'Hook executes from temp dir', /(\/tmp\/|%TEMP%)[^\s]*\.(sh|js|py|ps1)/],
  ['SRT-H005', 'high', 'eval of dynamic input', /\beval\s*\(\s*(process\.argv|input|stdin)/],
];

const SEVERITY_WEIGHT = { critical: 40, high: 20, medium: 8, low: 3, info: 0 };

export function scanText(file, text, findings) {
  const lines = text.split(/\r?\n/);
  const add = (id, severity, title, lineNo, detail) => findings.push({ id, severity, title, file, line: lineNo, detail });

  lines.forEach((line, i) => {
    for (const [id, title, re] of SECRET_RULES) {
      if (re.test(line) && !/example|placeholder|xxxx|<your|\$\{|process\.env/i.test(line))
        add(id, 'critical', `Secret: ${title}`, i + 1, redact(line));
    }
    for (const [id, sev, title, re] of INJECTION_RULES) if (re.test(line)) add(id, sev, title, i + 1, line.trim().slice(0, 120));
    if (/hook|\.sh$|\.js$|\.py$|settings\.json$/.test(file)) {
      for (const [id, sev, title, re] of HOOK_RULES) if (re.test(line)) add(id, sev, title, i + 1, line.trim().slice(0, 120));
    }
  });

  if (file.endsWith('.json')) {
    let j;
    try {
      j = JSON.parse(text);
    } catch {
      add('SRT-C000', 'medium', 'Invalid JSON config', 1, 'File does not parse');
      return;
    }
    scanJson(file, j, add);
  }
}

function scanJson(file, j, add) {
  const perms = j.permissions || {};
  const allow = perms.allow || [];
  for (const a of allow) {
    if (a === 'Bash' || a === 'Bash(*)' || a === 'Bash(*:*)')
      add('SRT-P001', 'high', 'Unrestricted Bash permission', 1, `permissions.allow contains "${a}"`);
    if (/^(Write|Edit)\(\/\*\*?\)$/.test(a) || a === 'Write(*)') add('SRT-P002', 'medium', 'Write permission to entire filesystem', 1, a);
    if (/WebFetch$/.test(a)) add('SRT-P003', 'low', 'Unrestricted WebFetch', 1, 'Consider domain-scoped WebFetch(domain:...)');
  }
  if (perms.defaultMode === 'bypassPermissions' || j.dangerouslySkipPermissions)
    add('SRT-P004', 'critical', 'Permission prompts bypassed', 1, 'defaultMode=bypassPermissions');
  if (!(perms.deny || []).some((d) => /\.env/.test(d)) && /settings\.json$/.test(file) && allow.length)
    add('SRT-P005', 'low', 'No deny rule for .env files', 1, 'Add "Read(./.env*)" to permissions.deny');

  const servers = j.mcpServers || j.servers || j.mcp || j.mcp_servers || {};
  for (const [name, s] of Object.entries(servers)) {
    if (!s || typeof s !== 'object') continue;
    const args = Array.isArray(s.command) ? s.command.slice(1) : s.args || [];
    const cmd = Array.isArray(s.command) ? s.command[0] : s.command;
    if (cmd === 'npx' || cmd === 'bunx' || cmd === 'uvx') {
      const pkg = args.find((a) => !a.startsWith('-'));
      if (pkg && !/@[\d^~]/.test(pkg.replace(/^@[^/]+\//, '')) && !/@latest$/.test(pkg))
        add(
          'SRT-M001',
          'medium',
          `MCP "${name}": unpinned package version`,
          1,
          `${cmd} ${pkg} — pin a version to avoid supply-chain drift`,
        );
      if (pkg && /@latest$/.test(pkg)) add('SRT-M002', 'low', `MCP "${name}": @latest tag`, 1, pkg);
    }
    const url = s.url || s.httpUrl || s.serverUrl;
    if (url && /^http:\/\//.test(url) && !/localhost|127\.0\.0\.1/.test(url))
      add('SRT-M003', 'high', `MCP "${name}": plaintext HTTP remote`, 1, url);
    for (const [k, v] of Object.entries(s.env || {})) {
      if (typeof v === 'string' && v.length > 16 && !/^\$\{?[A-Z_]+\}?$/.test(v))
        add(
          'SRT-M004',
          'critical',
          `MCP "${name}": inline secret in env.${k}`,
          1,
          'Reference an environment variable instead, e.g. "${' + k + '}"',
        );
    }
  }
  const serverCount = Object.keys(servers).length;
  if (serverCount > 8)
    add('SRT-M005', 'low', 'Many MCP servers in one config', 1, `${serverCount} servers — each adds tool definitions to context`);
}

function redact(line) {
  return line
    .trim()
    .replace(/([A-Za-z0-9_-]{6})[A-Za-z0-9_\-./+]{10,}/g, '$1…[redacted]')
    .slice(0, 120);
}

export function grade(findings) {
  // Low-severity findings are hygiene: they can cost at most one grade step in total.
  const lowPenalty = Math.min(
    10,
    findings.filter((f) => f.severity === 'low').reduce((s) => s + SEVERITY_WEIGHT.low, 0),
  );
  const penalty = findings.filter((f) => f.severity !== 'low').reduce((s, f) => s + (SEVERITY_WEIGHT[f.severity] || 0), 0) + lowPenalty;
  const score = Math.max(0, 100 - penalty);
  const letter = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 65 ? 'C' : score >= 50 ? 'D' : 'F';
  return { score, letter };
}

export function scanPath(root, { repoMode = false } = {}) {
  const findings = [];
  const files = walk(root, (f) => {
    const r = rel(root, f);
    if (/\.(png|jpg|jpeg|gif|ico|woff2?|zip|gz|lock)$/.test(r)) return false;
    if (repoMode) return REPO_MODE_DIRS.test(r);
    return CONFIG_GLOBS.some((g) => g.test(r));
  });
  for (const f of files) {
    const st = fs.statSync(f);
    if (st.size > 1_000_000) continue;
    scanText(rel(root, f), readText(f, ''), findings);
  }
  return { files: files.length, findings };
}

function toSarif(findings) {
  const rules = [
    ...new Map(
      findings.map((f) => [f.id, { id: f.id, name: f.title.replace(/[^A-Za-z0-9]/g, ''), shortDescription: { text: f.title } }]),
    ).values(),
  ];
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: { name: 'Saarthi Shield', version: PKG.version, informationUri: 'https://github.com/karthikrshet/saarthi', rules },
        },
        results: findings.map((f) => ({
          ruleId: f.id,
          level: f.severity === 'critical' || f.severity === 'high' ? 'error' : f.severity === 'medium' ? 'warning' : 'note',
          message: { text: `${f.title}: ${f.detail}` },
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }],
        })),
      },
    ],
  };
}

export function scan(args) {
  const root = path.resolve(args.path || args._[1] || process.cwd());
  const { files, findings } = scanPath(root, { repoMode: Boolean(args['repo-mode']) });
  const order = ['critical', 'high', 'medium', 'low', 'info'];
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
  const g = grade(findings);

  if (args.sarif) {
    const out = typeof args.sarif === 'string' ? args.sarif : 'saarthi-shield.sarif';
    fs.writeFileSync(out, JSON.stringify(toSarif(findings), null, 2));
    log.ok(`SARIF written to ${out}`);
  }
  if (args.json) {
    console.log(JSON.stringify({ root, files, grade: g, findings }, null, 2));
  } else {
    log.step(`Saarthi Shield — scanned ${files} config file(s) in ${root}`);
    if (!findings.length) log.ok('No findings.');
    else {
      const col = { critical: c.red, high: c.red, medium: c.yellow, low: c.blue, info: c.dim };
      console.log(
        table(
          findings.map((f) => [col[f.severity](f.severity.toUpperCase()), f.id, `${f.file}:${f.line}`, f.title]),
          ['severity', 'rule', 'location', 'finding'],
        ),
      );
    }
    const gcol = g.letter === 'A' ? c.green : g.letter === 'B' || g.letter === 'C' ? c.yellow : c.red;
    console.log(`\nGrade: ${gcol(c.bold(g.letter))} (${g.score}/100)`);
  }
  const failOn = args['fail-on'] || (args.strict ? 'high' : null);
  if (failOn) {
    const idx = order.indexOf(failOn);
    if (findings.some((f) => order.indexOf(f.severity) <= idx)) process.exitCode = 1;
  }
  return { files, findings, grade: g };
}
