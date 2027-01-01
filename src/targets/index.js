/**
 * Harness adapters. Each target turns the selected catalog into a list of write operations:
 *   { type: 'file', path, content }
 *   { type: 'block', path, id, content, comment? }            managed section inside a shared text file
 *   { type: 'json', path, pointer, key, value }               owned key inside a shared JSON file
 *   { type: 'json-array', path, pointer, items }              owned items appended to a JSON array
 * Paths are relative to the install base (project root, or $HOME for --scope user).
 */
import path from 'node:path';
import fs from 'node:fs';
import { stringifyFrontmatter, STATE_DIR } from '../lib/util.js';

const strip = (meta, keep) => Object.fromEntries(Object.entries(meta).filter(([k]) => keep.includes(k)));
const oneLine = (s) =>
  String(s || '')
    .replace(/\s+/g, ' ')
    .trim();
const tomlStr = (s) => '"""\n' + String(s).replace(/"""/g, '\\"\\"\\"') + '\n"""';

function skillFiles(skill, destDir) {
  const ops = [{ type: 'file', path: `${destDir}/${skill.name}/SKILL.md`, content: skill.text }];
  for (const a of skill.assets || []) {
    ops.push({
      type: 'file',
      path: `${destDir}/${skill.name}/${a.split(path.sep).join('/')}`,
      content: fs.readFileSync(path.join(skill.dir, a)),
    });
  }
  return ops;
}

function hookScriptOps(sel, catalogRoot) {
  const ops = [];
  const seen = new Set();
  for (const h of sel.hooks) {
    for (const s of [h.script, 'scripts/_lib.cjs']) {
      if (seen.has(s)) continue;
      seen.add(s);
      ops.push({
        type: 'file',
        path: `${STATE_DIR}/hooks/${path.basename(s)}`,
        content: fs.readFileSync(path.join(catalogRoot, 'hooks', s)),
        mode: 0o755,
      });
    }
  }
  return ops;
}

function hookCmd(h, ctx, envVar) {
  const file = `${STATE_DIR}/hooks/${path.basename(h.script)}`;
  const tier = ` --tier ${h.tier || 'standard'}`;
  if (ctx.scope === 'user') return `node "${path.join(ctx.base, file)}"${tier}`;
  return envVar ? `node "$${envVar}/${file}"${tier}` : `node ${file}${tier}`;
}

function agentIndex(sel, { skills = true } = {}) {
  const lines = [];
  if (sel.agents.length) {
    lines.push('## Specialist agents', '', 'Delegate to these roles when the task matches. Each lives in its own file.', '');
    for (const a of sel.agents) lines.push(`- **${a.name}** — ${oneLine(a.description)}`);
    lines.push('');
  }
  if (skills && sel.skills.length) {
    lines.push('## Skills (load on demand)', '', 'Open the SKILL.md only when the description matches the task.', '');
    for (const s of sel.skills) lines.push(`- **${s.name}** — ${oneLine(s.description)}`);
    lines.push('');
  }
  return lines.join('\n');
}

function rulesInline(sel) {
  return sel.rules.map((r) => r.body.trim()).join('\n\n');
}

/** One AGENTS.md block shared by every harness that reads AGENTS.md, so co-installed targets never fight. */
function agentsMdBlock(sel) {
  return `${HEADER}\n${rulesInline(sel)}\n\n${agentIndex(sel, { skills: false })}\nSkills are installed into your tool's own skills folder and load on demand.`;
}

/**
 * Factory for harnesses that follow the common AGENTS.md + skills-folder convention.
 * Formats for these tools are young and change often, so capabilities are reported as best-effort.
 */
function agentsMdHarness({ name, dir, memory = 'AGENTS.md', agents = true, commands = true, detectFiles = [] }) {
  return {
    name,
    bestEffort: true,
    detect: (cwd) => [dir, ...detectFiles].some((f) => fs.existsSync(path.join(cwd, f))),
    capabilities: {
      agents: agents ? 'files (best-effort)' : 'AGENTS.md index',
      skills: 'skills folder (best-effort)',
      commands: commands ? 'prompt files (best-effort)' : 'unsupported',
      rules: memory,
      hooks: 'unsupported',
      mcp: 'manual',
    },
    render(sel) {
      const ops = [];
      for (const sk of sel.skills) ops.push(...skillFiles(sk, `${dir}/skills`));
      if (agents)
        for (const a of sel.agents)
          ops.push({
            type: 'file',
            path: `${dir}/agents/${a.name}.md`,
            content: stringifyFrontmatter(strip(a.meta, ['name', 'description']), a.body),
          });
      if (commands)
        for (const cmd of sel.commands)
          ops.push({
            type: 'file',
            path: `${dir}/commands/${cmd.name}.md`,
            content: stringifyFrontmatter({ description: oneLine(cmd.description) }, cmd.body),
          });
      ops.push({ type: 'block', path: memory, id: 'core', content: agentsMdBlock(sel) });
      return ops;
    },
  };
}

const HEADER = '# Saarthi\n\nInstalled by `saarthi`. Edit outside the managed block; run `saarthi repair` to restore it.\n';

export const TARGETS = {
  claude: {
    name: 'Claude Code',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.claude')) || fs.existsSync(path.join(cwd, 'CLAUDE.md')),
    capabilities: { agents: 'native', skills: 'native', commands: 'native', rules: 'native', hooks: 'native', mcp: 'native' },
    render(sel, ctx) {
      const root = ctx.scope === 'user' ? '.claude' : '.claude';
      const memFile = ctx.scope === 'user' ? '.claude/CLAUDE.md' : 'CLAUDE.md';
      const ops = [];
      for (const a of sel.agents) {
        ops.push({
          type: 'file',
          path: `${root}/agents/${a.name}.md`,
          content: stringifyFrontmatter(strip(a.meta, ['name', 'description', 'tools', 'model', 'color']), a.body),
        });
      }
      for (const s of sel.skills) ops.push(...skillFiles(s, `${root}/skills`));
      for (const cmd of sel.commands) {
        ops.push({
          type: 'file',
          path: `${root}/commands/${cmd.name}.md`,
          content: stringifyFrontmatter(strip(cmd.meta, ['description', 'argument-hint', 'allowed-tools', 'model']), cmd.body),
        });
      }
      for (const r of sel.rules) ops.push({ type: 'file', path: `${root}/rules/${r.id}.md`, content: r.body });
      if (sel.rules.length) {
        const imports = sel.rules.map((r) => `@${ctx.scope === 'user' ? '~/.claude' : '.claude'}/rules/${r.id}.md`).join('\n');
        ops.push({ type: 'block', path: memFile, id: 'rules', content: `## Saarthi rules\n\n${imports}` });
      }
      if (sel.hooks.length) {
        ops.push(...hookScriptOps(sel, ctx.catalogRoot));
        const byEvent = {};
        for (const h of sel.hooks) {
          const ev = h.events?.claude;
          if (!ev) continue;
          (byEvent[ev.event] ||= []).push({
            ...(ev.matcher ? { matcher: ev.matcher } : {}),
            hooks: [{ type: 'command', command: hookCmd(h, ctx, 'CLAUDE_PROJECT_DIR'), timeout: h.timeout || 30 }],
          });
        }
        for (const [event, items] of Object.entries(byEvent)) {
          ops.push({ type: 'json-array', path: `${root}/settings.json`, pointer: ['hooks', event], items });
        }
      }
      if (ctx.statusline) {
        ops.push({
          type: 'file',
          path: `${STATE_DIR}/hooks/statusline.cjs`,
          content: fs.readFileSync(path.join(ctx.catalogRoot, 'hooks', 'scripts', 'statusline.cjs')),
          mode: 0o755,
        });
        const cmd =
          ctx.scope === 'user'
            ? `node "${path.join(ctx.base, STATE_DIR, 'hooks', 'statusline.cjs')}"`
            : `node "$CLAUDE_PROJECT_DIR/${STATE_DIR}/hooks/statusline.cjs"`;
        ops.push({
          type: 'json',
          path: `${root}/settings.json`,
          pointer: [],
          key: 'statusLine',
          value: { type: 'command', command: cmd, padding: 0 },
        });
      }
      if (ctx.scope !== 'user') {
        for (const [id, cfg] of Object.entries(sel.mcp))
          ops.push({ type: 'json', path: '.mcp.json', pointer: ['mcpServers'], key: id, value: cfg });
      }
      return ops;
    },
  },

  codex: {
    name: 'OpenAI Codex',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.codex')) || fs.existsSync(path.join(cwd, 'AGENTS.md')),
    capabilities: {
      agents: 'index in AGENTS.md',
      skills: 'native',
      commands: 'prompts',
      rules: 'AGENTS.md',
      hooks: 'unsupported',
      mcp: 'config.toml',
    },
    render(sel) {
      const ops = [];
      for (const s of sel.skills) ops.push(...skillFiles(s, '.codex/skills'));
      for (const a of sel.agents) ops.push({ type: 'file', path: `.codex/agents/${a.name}.md`, content: a.text });
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.codex/prompts/${cmd.name}.md`,
          content: stringifyFrontmatter(strip(cmd.meta, ['description', 'argument-hint']), cmd.body),
        });
      ops.push({ type: 'block', path: 'AGENTS.md', id: 'core', content: agentsMdBlock(sel) });
      if (Object.keys(sel.mcp).length) {
        const toml = Object.entries(sel.mcp)
          .map(([id, c]) => {
            const lines = [`[mcp_servers.${id}]`];
            if (c.command) lines.push(`command = ${JSON.stringify(c.command)}`, `args = ${JSON.stringify(c.args || [])}`);
            if (c.url) lines.push(`url = ${JSON.stringify(c.url)}`);
            return lines.join('\n');
          })
          .join('\n\n');
        ops.push({ type: 'block', path: '.codex/config.toml', id: 'mcp', content: toml, comment: ['#', ''] });
      }
      return ops;
    },
  },

  cursor: {
    name: 'Cursor',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.cursor')),
    capabilities: {
      agents: 'agent-requested rules',
      skills: 'agent-requested rules',
      commands: 'native',
      rules: 'native (.mdc)',
      hooks: 'partial',
      mcp: 'native',
    },
    render(sel, ctx) {
      const ops = [];
      const mdc = (description, alwaysApply, body, globs) =>
        stringifyFrontmatter({ description: oneLine(description), globs: globs || '', alwaysApply }, body);
      for (const r of sel.rules)
        ops.push({
          type: 'file',
          path: `.cursor/rules/af-${r.id}.mdc`,
          content: mdc(r.description || r.name, !r.meta.globs, r.body, r.meta.globs),
        });
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.cursor/rules/af-agent-${a.name}.mdc`,
          content: mdc(`Act as ${a.name}: ${a.description}`, false, a.body),
        });
      for (const s of sel.skills)
        ops.push({ type: 'file', path: `.cursor/rules/af-skill-${s.name}.mdc`, content: mdc(s.description, false, s.body) });
      for (const cmd of sel.commands) ops.push({ type: 'file', path: `.cursor/commands/${cmd.name}.md`, content: cmd.body });
      for (const [id, cfg] of Object.entries(sel.mcp))
        ops.push({ type: 'json', path: '.cursor/mcp.json', pointer: ['mcpServers'], key: id, value: cfg });
      const cursorHooks = sel.hooks.filter((h) => h.events?.cursor);
      if (cursorHooks.length) {
        ops.push(...hookScriptOps({ hooks: cursorHooks }, ctx.catalogRoot));
        ops.push({ type: 'json', path: '.cursor/hooks.json', pointer: [], key: 'version', value: 1 });
        const byEvent = {};
        for (const h of cursorHooks) (byEvent[h.events.cursor.event] ||= []).push({ command: hookCmd(h, ctx) + ' --harness cursor' });
        for (const [event, items] of Object.entries(byEvent))
          ops.push({ type: 'json-array', path: '.cursor/hooks.json', pointer: ['hooks', event], items });
      }
      return ops;
    },
  },

  opencode: {
    name: 'OpenCode',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.opencode')) || fs.existsSync(path.join(cwd, 'opencode.json')),
    capabilities: { agents: 'native', skills: 'native', commands: 'native', rules: 'AGENTS.md', hooks: 'plugin (manual)', mcp: 'native' },
    render(sel) {
      const ops = [];
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.opencode/agent/${a.name}.md`,
          content: stringifyFrontmatter({ description: oneLine(a.description), mode: 'subagent' }, a.body),
        });
      for (const s of sel.skills) ops.push(...skillFiles(s, '.opencode/skill'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.opencode/command/${cmd.name}.md`,
          content: stringifyFrontmatter({ description: oneLine(cmd.description) }, cmd.body),
        });
      ops.push({ type: 'block', path: 'AGENTS.md', id: 'core', content: agentsMdBlock(sel) });
      for (const [id, cfg] of Object.entries(sel.mcp)) {
        const value = cfg.url
          ? { type: 'remote', url: cfg.url, enabled: true }
          : { type: 'local', command: [cfg.command, ...(cfg.args || [])], enabled: true };
        ops.push({ type: 'json', path: 'opencode.json', pointer: ['mcp'], key: id, value });
      }
      return ops;
    },
  },

  gemini: {
    name: 'Gemini CLI',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.gemini')) || fs.existsSync(path.join(cwd, 'GEMINI.md')),
    capabilities: {
      agents: 'context files',
      skills: 'context files',
      commands: 'native (.toml)',
      rules: 'GEMINI.md',
      hooks: 'unsupported',
      mcp: 'native',
    },
    render(sel) {
      const ops = [];
      for (const a of sel.agents) ops.push({ type: 'file', path: `.gemini/agents/${a.name}.md`, content: a.text });
      for (const s of sel.skills) ops.push(...skillFiles(s, '.gemini/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.gemini/commands/${cmd.name}.toml`,
          content: `description = ${JSON.stringify(oneLine(cmd.description))}\nprompt = ${tomlStr(cmd.body.replace(/\$ARGUMENTS/g, '{{args}}'))}\n`,
        });
      ops.push({
        type: 'block',
        path: 'GEMINI.md',
        id: 'core',
        content: `${HEADER}\n${rulesInline(sel)}\n\n${agentIndex(sel)}\nAgent files: \`.gemini/agents/\`. Skills: \`.gemini/skills/\`.`,
      });
      for (const [id, cfg] of Object.entries(sel.mcp))
        ops.push({
          type: 'json',
          path: '.gemini/settings.json',
          pointer: ['mcpServers'],
          key: id,
          value: cfg.url ? { httpUrl: cfg.url } : cfg,
        });
      return ops;
    },
  },

  qwen: {
    name: 'Qwen Code',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.qwen')) || fs.existsSync(path.join(cwd, 'QWEN.md')),
    capabilities: {
      agents: 'native',
      skills: 'context files',
      commands: 'native (.toml)',
      rules: 'QWEN.md',
      hooks: 'unsupported',
      mcp: 'native',
    },
    render(sel) {
      const ops = [];
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.qwen/agents/${a.name}.md`,
          content: stringifyFrontmatter(strip(a.meta, ['name', 'description']), a.body),
        });
      for (const s of sel.skills) ops.push(...skillFiles(s, '.qwen/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.qwen/commands/${cmd.name}.toml`,
          content: `description = ${JSON.stringify(oneLine(cmd.description))}\nprompt = ${tomlStr(cmd.body.replace(/\$ARGUMENTS/g, '{{args}}'))}\n`,
        });
      ops.push({ type: 'block', path: 'QWEN.md', id: 'core', content: `${HEADER}\n${rulesInline(sel)}\n\n${agentIndex(sel)}` });
      for (const [id, cfg] of Object.entries(sel.mcp))
        ops.push({ type: 'json', path: '.qwen/settings.json', pointer: ['mcpServers'], key: id, value: cfg });
      return ops;
    },
  },

  copilot: {
    name: 'GitHub Copilot (VS Code)',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.github', 'copilot-instructions.md')) || fs.existsSync(path.join(cwd, '.vscode')),
    capabilities: {
      agents: 'custom agents',
      skills: 'instructions',
      commands: 'prompt files',
      rules: 'instructions',
      hooks: 'unsupported',
      mcp: 'native',
    },
    render(sel) {
      const ops = [];
      for (const r of sel.rules)
        ops.push({
          type: 'file',
          path: `.github/instructions/af-${r.id}.instructions.md`,
          content: stringifyFrontmatter({ applyTo: r.meta.globs || '**' }, r.body),
        });
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.github/agents/${a.name}.agent.md`,
          content: stringifyFrontmatter({ description: oneLine(a.description) }, a.body),
        });
      for (const s of sel.skills) ops.push(...skillFiles(s, '.github/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.github/prompts/${cmd.name}.prompt.md`,
          content: stringifyFrontmatter(
            { description: oneLine(cmd.description), mode: 'agent' },
            cmd.body.replace(/\$ARGUMENTS/g, '${input:args}'),
          ),
        });
      ops.push({
        type: 'block',
        path: '.github/copilot-instructions.md',
        id: 'core',
        content: `${HEADER}\n${agentIndex(sel)}\nSkills live in \`.github/skills/\`; open one when its description matches.`,
      });
      for (const [id, cfg] of Object.entries(sel.mcp))
        ops.push({
          type: 'json',
          path: '.vscode/mcp.json',
          pointer: ['servers'],
          key: id,
          value: cfg.url ? { type: 'http', url: cfg.url } : { type: 'stdio', ...cfg },
        });
      return ops;
    },
  },

  windsurf: {
    name: 'Windsurf',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.windsurf')),
    capabilities: {
      agents: 'model-decision rules',
      skills: 'model-decision rules',
      commands: 'workflows',
      rules: 'native',
      hooks: 'unsupported',
      mcp: 'global only',
    },
    render(sel) {
      const ops = [];
      for (const r of sel.rules)
        ops.push({
          type: 'file',
          path: `.windsurf/rules/af-${r.id}.md`,
          content: stringifyFrontmatter({ trigger: r.meta.globs ? 'glob' : 'always_on', globs: r.meta.globs }, r.body),
        });
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.windsurf/rules/af-agent-${a.name}.md`,
          content: stringifyFrontmatter({ trigger: 'model_decision', description: oneLine(a.description) }, a.body),
        });
      for (const s of sel.skills)
        ops.push({
          type: 'file',
          path: `.windsurf/rules/af-skill-${s.name}.md`,
          content: stringifyFrontmatter({ trigger: 'model_decision', description: oneLine(s.description) }, s.body),
        });
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.windsurf/workflows/${cmd.name}.md`,
          content: stringifyFrontmatter({ description: oneLine(cmd.description) }, cmd.body),
        });
      return ops;
    },
  },

  kiro: {
    name: 'Kiro',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.kiro')),
    capabilities: {
      agents: 'manual steering',
      skills: 'manual steering',
      commands: 'manual steering',
      rules: 'native steering',
      hooks: 'unsupported',
      mcp: 'native',
    },
    render(sel) {
      const ops = [];
      for (const r of sel.rules)
        ops.push({
          type: 'file',
          path: `.kiro/steering/af-${r.id}.md`,
          content: stringifyFrontmatter(
            r.meta.globs ? { inclusion: 'fileMatch', fileMatchPattern: r.meta.globs } : { inclusion: 'always' },
            r.body,
          ),
        });
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.kiro/steering/af-agent-${a.name}.md`,
          content: stringifyFrontmatter({ inclusion: 'manual' }, a.body),
        });
      for (const s of sel.skills)
        ops.push({
          type: 'file',
          path: `.kiro/steering/af-skill-${s.name}.md`,
          content: stringifyFrontmatter({ inclusion: 'manual' }, s.body),
        });
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.kiro/steering/af-cmd-${cmd.name}.md`,
          content: stringifyFrontmatter({ inclusion: 'manual' }, cmd.body),
        });
      for (const [id, cfg] of Object.entries(sel.mcp))
        ops.push({ type: 'json', path: '.kiro/settings/mcp.json', pointer: ['mcpServers'], key: id, value: cfg });
      return ops;
    },
  },

  antigravity: {
    name: 'Google Antigravity',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.agent')),
    capabilities: { agents: 'rules', skills: 'rules', commands: 'workflows', rules: 'native', hooks: 'unsupported', mcp: 'global only' },
    render(sel) {
      const ops = [];
      for (const r of sel.rules) ops.push({ type: 'file', path: `.agent/rules/af-${r.id}.md`, content: r.body });
      for (const a of sel.agents) ops.push({ type: 'file', path: `.agent/rules/af-agent-${a.name}.md`, content: a.body });
      for (const s of sel.skills) ops.push(...skillFiles(s, '.agent/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.agent/workflows/${cmd.name}.md`,
          content: stringifyFrontmatter({ description: oneLine(cmd.description) }, cmd.body),
        });
      return ops;
    },
  },

  zed: {
    name: 'Zed',
    detect: (cwd) => fs.existsSync(path.join(cwd, '.zed')) || fs.existsSync(path.join(cwd, '.rules')),
    capabilities: { agents: 'index', skills: 'index', commands: 'unsupported', rules: '.rules', hooks: 'unsupported', mcp: 'settings' },
    render(sel) {
      return [{ type: 'block', path: '.rules', id: 'core', content: `${HEADER}\n${rulesInline(sel)}\n\n${agentIndex(sel)}` }];
    },
  },

  trae: {
    name: 'Trae',
    bestEffort: true,
    detect: (cwd) => fs.existsSync(path.join(cwd, '.trae')),
    capabilities: {
      agents: 'index',
      skills: 'index',
      commands: 'unsupported',
      rules: 'project_rules.md',
      hooks: 'unsupported',
      mcp: 'manual',
    },
    render(sel) {
      return [
        {
          type: 'block',
          path: '.trae/rules/project_rules.md',
          id: 'core',
          content: `${HEADER}\n${rulesInline(sel)}\n\n${agentIndex(sel)}`,
        },
      ];
    },
  },

  codebuddy: {
    name: 'CodeBuddy',
    bestEffort: true,
    detect: (cwd) => fs.existsSync(path.join(cwd, '.codebuddy')) || fs.existsSync(path.join(cwd, 'CODEBUDDY.md')),
    capabilities: {
      agents: 'native (best-effort)',
      skills: 'native (best-effort)',
      commands: 'native (best-effort)',
      rules: 'CODEBUDDY.md',
      hooks: 'unsupported',
      mcp: 'manual',
    },
    render(sel) {
      const ops = [];
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.codebuddy/agents/${a.name}.md`,
          content: stringifyFrontmatter(strip(a.meta, ['name', 'description', 'tools', 'model']), a.body),
        });
      for (const sk of sel.skills) ops.push(...skillFiles(sk, '.codebuddy/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.codebuddy/commands/${cmd.name}.md`,
          content: stringifyFrontmatter(strip(cmd.meta, ['description', 'argument-hint']), cmd.body),
        });
      ops.push({ type: 'block', path: 'CODEBUDDY.md', id: 'core', content: `${HEADER}\n${rulesInline(sel)}` });
      return ops;
    },
  },

  qoder: {
    name: 'Qoder',
    bestEffort: true,
    detect: (cwd) => fs.existsSync(path.join(cwd, '.qoder')),
    capabilities: {
      agents: 'files (best-effort)',
      skills: 'skills folder (best-effort)',
      commands: 'native (best-effort)',
      rules: '.qoder/rules',
      hooks: 'unsupported',
      mcp: 'manual',
    },
    render(sel) {
      const ops = [];
      for (const r of sel.rules) ops.push({ type: 'file', path: `.qoder/rules/af-${r.id}.md`, content: r.body });
      for (const a of sel.agents)
        ops.push({
          type: 'file',
          path: `.qoder/agents/${a.name}.md`,
          content: stringifyFrontmatter(strip(a.meta, ['name', 'description', 'tools']), a.body),
        });
      for (const sk of sel.skills) ops.push(...skillFiles(sk, '.qoder/skills'));
      for (const cmd of sel.commands)
        ops.push({
          type: 'file',
          path: `.qoder/commands/${cmd.name}.md`,
          content: stringifyFrontmatter({ description: oneLine(cmd.description) }, cmd.body),
        });
      return ops;
    },
  },

  kimi: agentsMdHarness({ name: 'Kimi Code', dir: '.kimi' }),
  grok: agentsMdHarness({ name: 'Grok CLI', dir: '.grok', memory: '.grok/GROK.md' }),
  hermes: agentsMdHarness({ name: 'Hermes Agent', dir: '.hermes', agents: false }),
  pi: agentsMdHarness({ name: 'Pi coding agent', dir: '.pi', agents: false }),
  openclaw: agentsMdHarness({ name: 'OpenClaw', dir: '.openclaw', agents: false, commands: false }),
  adal: agentsMdHarness({ name: 'AdaL', dir: '.adal' }),
};

/** Files every target shares: context modes and workflow playbooks live in .saarthi/ for all harnesses. */
export function sharedOps(sel) {
  const ops = [];
  for (const c of sel.contexts || []) ops.push({ type: 'file', path: `${STATE_DIR}/contexts/${c.name}.md`, content: c.text });
  for (const w of sel.workflows || []) ops.push({ type: 'file', path: `${STATE_DIR}/workflows/${w.name}.md`, content: w.text });
  return ops;
}

export function detectTargets(cwd) {
  return Object.entries(TARGETS)
    .filter(([, t]) => t.detect(cwd))
    .map(([id]) => id);
}
