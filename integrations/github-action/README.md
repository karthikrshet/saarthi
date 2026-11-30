# Saarthi Shield GitHub Action

```yaml
# .github/workflows/agent-security.yml
name: Agent security
on: [pull_request]
permissions:
  contents: read
  security-events: write
jobs:
  shield:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - uses: karthikrshet/saarthi@v1
        with:
          fail-on: high
      - uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: saarthi-shield.sarif
          category: saarthi-shield
```

Findings appear inline on the pull request under **Security → Code scanning**.
