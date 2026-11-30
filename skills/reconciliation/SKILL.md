---
name: reconciliation
description: Reconcile internal records with gateway settlements and bank statements; detect and resolve mismatches.
tags: [payments, data-ml]
---

# Reconciliation

## When to use

- Daily finance ops, payout systems

## Procedure

1. Pull settlement reports via API
2. Match by payment ID and amount
3. Classify mismatches (missing, amount diff, fee diff, refund)
4. Alert and create review tasks
5. Keep an audit log

## Checklist

- [ ] Daily automated run
- [ ] Mismatch dashboard

## Anti-patterns

- Manual spreadsheet reconciliation forever
