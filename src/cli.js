import { parseArgs, c, log, PKG } from './lib/util.js';
import { install, setup } from './commands/install.js';
import { doctor, repair, uninstall, listInstalled } from './commands/maintenance.js';
import { scan } from './commands/scan.js';
import { budget, cost } from './commands/insight.js';
import { memory } from './commands/memory.js';
import { scaffold, validate, catalog, evalTriggers } from './commands/authoring.js';
import { contextCmd, workflowCmd } from './commands/playbooks.js';
import { status, hooks, skills } from './commands/status.js';
import { TARGETS } from './targets/index.js';

const HELP = `
${c.bold('Saarthi')} ${c.dim('v' + PKG.version)} — the charioteer for your coding agents

${c.bold('Usage')}  saarthi <command> [options]

${c.bold('Install')}
  setup                     Guided install (detects harnesses + languages)
  install                   Non-interactive install
      --profile <name>        minimal | standard | full | <see catalog>
      --pack a,b              Language/domain packs (typescript, python, payments, ai-agents…)
      --target a,b            ${Object.keys(TARGETS).length} harnesses: ${Object.keys(TARGETS).join(', ')}
      --scope project|user    Where to install (user = ~/.claude, claude target only)
      --only skills,agents    Install only some component kinds
      --statusline            Claude Code: add the Saarthi status line (model, branch, context, cost)
      --dry-run  --force
  status                    One-screen overview: install, health, budget, shield, memory
  list-installed [--files]  Show what Saarthi installed here
  doctor [--verbose]        Health check: missing/modified files, duplicates, versions
  repair [--force]          Restore missing files and update to this version
  uninstall [--purge]       Remove everything Saarthi installed (keeps your edits)

${c.bold('Security & cost')}
  scan [path]               Saarthi Shield: secrets, permissions, MCP, hooks, prompt injection
      --json  --sarif [file]  --fail-on high  --repo-mode
  budget [--limit 200000]   Per-turn context cost of rules, descriptions and MCP servers
  cost [--since 7d] [--by day|model|project]   Token + $ usage from Claude Code transcripts

${c.bold('Hooks & skills')}
  hooks list | enable <id> | disable <id> | profile <minimal|standard|strict>
  skills stats [--days 30]  Which installed skills are actually used

${c.bold('Memory')}
  memory list|add|forget|prune|promote|sessions|export|import

${c.bold('Modes & playbooks')}
  context list|show <mode>      dev, review, research, debug, incident, teach, ship
  workflow list|show <name>     feature, bugfix, refactor, release, security-audit, payment-integration…

${c.bold('Authoring')}
  catalog [query] [--kind skills] [--tag security]
  new <agent|skill|command|rule> <name>
  validate [--dir path] [--verbose]
  eval [--threshold 0.55]   Skill trigger evals + description-collision report

  -v, --version   -h, --help
`;

export async function main(argv) {
  const args = parseArgs(argv);
  const cmd = args._[0];
  if (args.v || args.version) return console.log(PKG.version);
  if (!cmd || args.h || args.help || cmd === 'help') return console.log(HELP);
  try {
    switch (cmd) {
      case 'setup':
        return await setup(args);
      case 'status':
        return status(args);
      case 'hooks':
        return hooks(args);
      case 'skills':
        return skills(args);
      case 'install':
        return await install(args);
      case 'list-installed':
      case 'list':
        return listInstalled(args);
      case 'doctor':
        return doctor(args);
      case 'repair':
      case 'update':
        return await repair(args);
      case 'uninstall':
        return uninstall(args);
      case 'scan':
      case 'shield':
        return scan(args);
      case 'budget':
      case 'context-budget':
        return budget(args);
      case 'cost':
        return cost(args);
      case 'memory':
        return memory(args);
      case 'context':
      case 'mode':
        return contextCmd(args);
      case 'workflow':
        return workflowCmd(args);
      case 'catalog':
        return catalog(args);
      case 'new':
        return scaffold(args);
      case 'validate':
        return validate(args);
      case 'eval':
        return evalTriggers(args);
      default:
        log.err(`Unknown command "${cmd}"`);
        console.log(HELP);
        process.exitCode = 1;
    }
  } catch (e) {
    log.err(e.message);
    if (process.env.SAARTHI_DEBUG) console.error(e.stack);
    process.exitCode = 1;
  }
}
