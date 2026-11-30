---
name: csharp
description: C#/.NET standards
globs: "**/*.cs"
---

# C# / .NET

- Nullable reference types enabled; warnings as errors in CI.
- Async all the way; never `.Result` or `.Wait()`.
- `using`/`await using` for disposables.
- Correct DI lifetimes; no captive dependencies.
