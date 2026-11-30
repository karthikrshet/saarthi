---
name: ledger-design
description: "Double-entry ledger design: accounts, immutable journal entries, balances, holds and reversals."
tags: [payments, database]
---

# Ledger Design

## When to use

- Wallets, marketplaces, payouts

## Procedure

1. Every transaction posts balanced entries
2. Entries are append-only
3. Corrections are reversals
4. Balances derived or snapshotted with versioning
5. Use database transactions and row locks for posting

## Checklist

- [ ] Sum of debits equals credits
- [ ] Concurrency tested

## Anti-patterns

- Updating a balance column without entries
