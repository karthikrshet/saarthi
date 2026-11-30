---
name: typescript
description: TypeScript/JavaScript standards
globs: "**/*.{ts,tsx,js,jsx,mjs,cjs}"
---

# TypeScript

- `strict` mode; no `any` (use `unknown` and narrow). No `@ts-ignore` without a linked reason.
- Model state with discriminated unions; avoid boolean flag soup.
- Validate external data at runtime (zod/valibot) — types do not exist at runtime.
- `async`/`await` with proper error handling; no floating promises.
- Prefer named exports; avoid barrel files that create cycles.
- Run `tsc --noEmit`, the linter and tests before finishing.
