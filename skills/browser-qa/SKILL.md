---
name: browser-qa
description: "Exploratory browser QA with Chrome DevTools or Playwright MCP: walk user flows, check console/network errors, responsive layouts and accessibility."
tags: [frontend, testing]
---

# Browser Qa

## When to use

- Verifying a UI change end to end
- Reproducing a user-reported bug

## Procedure

1. Open the page through the browser MCP
2. Walk the main flow and edge cases
3. Check console errors and failed network requests
4. Test mobile and desktop widths
5. Run an accessibility check
6. Record findings with screenshots

## Checklist

- [ ] No console errors
- [ ] Key flow works on mobile width

## Anti-patterns

- Declaring a UI change done without opening it
