---
name: golang
description: Go standards
globs: "**/*.go"
---

# Go

- `gofmt`/`goimports` formatting; `go vet` and `staticcheck` clean.
- Always check errors; wrap with `fmt.Errorf("...: %w", err)`.
- Pass `context.Context` as the first parameter; respect cancellation.
- Accept interfaces, return structs; keep interfaces small.
- Table-driven tests; run with `-race` in CI.
