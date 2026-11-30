---
name: upi-and-india-payments
description: "Indian payments specifics: UPI intents/collect, UPI AutoPay mandates, RBI e-mandate rules, card tokenisation, netbanking and settlement cycles."
tags: [payments, fintech-india]
---

# Upi And India Payments

## When to use

- Building payments for Indian users

## Procedure

1. Prefer UPI intent on mobile and QR on desktop
2. Use gateway-hosted mandates for recurring (AutoPay/e-mandate) and respect pre-debit notification rules
3. Never store card numbers; use network tokenisation via the gateway
4. Handle pending states (UPI can settle late)
5. Reconcile with T+1/T+2 settlement reports

## Checklist

- [ ] Pending/timeout states handled
- [ ] Pre-debit notifications sent

## Anti-patterns

- Treating UPI pending as failed immediately
- Storing raw card data
