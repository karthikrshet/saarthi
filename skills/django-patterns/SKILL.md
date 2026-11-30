---
name: django-patterns
description: "Django best practices: apps, models, querysets, migrations, DRF serializers and permissions."
tags: [python, backend]
---

# Django Patterns

## When to use

- Django projects

## Procedure

1. Fat models / service layer for logic;select_related/prefetch_related
2. DRF permissions per view
3. Settings from env
4. Tests with pytest-django

## Checklist

- [ ] No N+1 in list views

## Anti-patterns

- Logic in templates or views
