---
name: observability
description: Structured logs, metrics and traces with OpenTelemetry; SLIs/SLOs and actionable alerts.
tags: [observability, backend]
---

# Observability

## When to use

- New services; incidents revealed blind spots

## Procedure

1. Use structured JSON logs with request IDs
2. Emit RED metrics per endpoint
3. Propagate trace context
4. Define SLOs
5. Alert on burn rate

## Checklist

- [ ] No PII in logs
- [ ] Dashboards per service

## Anti-patterns

- Alerting on CPU instead of user impact
