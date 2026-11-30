# Security guide

Agents run real commands with your credentials. Saarthi's security model has three layers.

## 1. Prevent (hooks, at runtime)

| Hook | Blocks |
|---|---|
| `guard-bash` | Recursive deletes of root/home, force-pushes to protected branches, `--no-verify`, remote scripts piped to a shell, `chmod 777`, destructive SQL, `npm publish`, unscoped `terraform apply/destroy`, reading `.env` |
| `secret-guard` | Writing API keys, tokens and private keys into files |
| `protect-files` | Edits to `.env*`, lockfiles, `.git/`, build output, and paths you configure |
| `mcp-guard` | Secrets in MCP tool arguments; calls to denied MCP servers |

Add project-specific blocks in `.saarthi/config.json` (`blockedCommands`, `protectedPaths`, `deniedMcpServers`).
Hooks are a safety net, not a sandbox: for untrusted code, also run the agent in a container or VM.

## 2. Detect (Saarthi Shield, before and in CI)

```bash
saarthi scan --sarif shield.sarif --fail-on high
```

Run it locally after changing agent config and in CI on every PR (see `.github/workflows/ci.yml` for an example).

## 3. Review (agents and skills)

- `/security-scan` combines Shield, dependency audits and the `security-reviewer` agent.
- Skills: `security-review`, `threat-modeling`, `agent-security`, `prompt-injection-defense`, `secrets-management`, `webhook-handling`, `kyc-data-handling`.

## Recommended permissions (Claude Code)

```json
{
  "permissions": {
    "allow": ["Bash(npm test:*)", "Bash(npm run lint:*)", "Bash(git status)", "Bash(git diff:*)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(**/*.pem)", "Bash(curl:*)"]
  }
}
```

## If a secret leaks

1. Rotate it immediately at the provider.
2. Remove it from history (`git filter-repo`) and force-push only after coordinating with your team.
3. Audit provider logs for misuse.
4. Add the pattern to `.saarthi/config.json` or open an issue so Shield detects it.
