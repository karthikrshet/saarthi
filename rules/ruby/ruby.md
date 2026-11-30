---
name: ruby
description: Ruby/Rails standards
globs: "**/*.rb"
---

# Ruby / Rails

- RuboCop clean; strong params everywhere.
- Authorise every action (Pundit/CanCanCan).
- `includes`/`preload` to avoid N+1.
- Keep callbacks free of external side effects; use jobs.
