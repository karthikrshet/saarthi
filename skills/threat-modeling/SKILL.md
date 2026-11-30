---
name: threat-modeling
description: Lightweight STRIDE threat modelling for a feature or system before building it.
tags: [security, architecture]
---

# Threat Modeling

## When to use

- New services, integrations or data flows
- Handling sensitive data

## Procedure

1. Draw the data flow (text is fine)
2. Mark trust boundaries
3. For each element apply STRIDE
4. Rate likelihood and impact
5. Choose mitigations and owners

## Checklist

- [ ] Every boundary has mitigations
- [ ] Residual risks accepted explicitly

## Anti-patterns

- Threat models nobody revisits
