# Husky

```bash
npx husky init
echo "npx --yes saarthi-harness scan --fail-on high" > .husky/pre-commit
```

The scan takes well under a second on typical repos because it reads only agent configuration files.
