---
name: rust
description: Rust standards
globs: "**/*.rs"
---

# Rust

- `cargo fmt` and `cargo clippy -- -D warnings` clean.
- No `unwrap()`/`expect()` in library code paths; return `Result`.
- `thiserror` for library errors, `anyhow` in binaries.
- Every `unsafe` block has a `// SAFETY:` comment.
- Do not hold locks across `.await`.
