# Security policy

## Supported versions

The latest minor release receives security fixes.

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's private vulnerability reporting
(**Security → Report a vulnerability** on this repository). You will get an acknowledgement within 72 hours.

In scope: the CLI, hook scripts, Shield rules that miss or mis-handle secrets, and any way Saarthi could cause
a harness to run unintended commands.

## Official distribution channels

Install Saarthi only from:

- this repository: `github.com/karthikrshet/saarthi`
- GitHub: `npx github:karthikrshet/saarthi`. Saarthi is **not on npm**, so a package called `saarthi-harness` there is not from this project
- the plugin marketplaces that point to this repository

Re-uploads elsewhere may be modified. Saarthi has zero runtime dependencies; if a package claiming to be
Saarthi pulls in dependencies or runs install scripts, do not use it.
