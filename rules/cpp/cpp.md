---
name: cpp
description: C++ standards
globs: "**/*.{cpp,cc,cxx,h,hpp}"
---

# C++

- RAII for every resource; no raw `new`/`delete`.
- `const` by default; pass by `const&` or value + move.
- Build with `-Wall -Wextra -Werror` and run sanitizers in CI.
- `clang-format` and `clang-tidy` clean.
