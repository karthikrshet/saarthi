---
name: i18n-l10n
description: "Internationalisation: message catalogs, ICU plurals, locale formatting (dates, numbers, INR lakh/crore), RTL support."
tags: [i18n, frontend]
---

# I18N L10N

## When to use

- Multi-language or multi-region apps

## Procedure

1. Externalise strings
2. Use ICU MessageFormat
3. Format with Intl APIs (en-IN groups 1,00,000)
4. Support RTL with logical CSS properties
5. Pseudo-localise to find issues

## Checklist

- [ ] No concatenated sentences

## Anti-patterns

- Hardcoded date formats
