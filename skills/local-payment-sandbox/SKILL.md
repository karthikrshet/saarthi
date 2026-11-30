---
name: local-payment-sandbox
description: "Test payment flows locally with a gateway emulator or sandbox: simulate success, failure, pending and duplicate webhooks."
tags: [payments, testing]
---

# Local Payment Sandbox

## When to use

- Developing payment features without hitting real gateways

## Procedure

1. Run a local emulator (e.g. LocalPay for Razorpay-compatible APIs) or the official sandbox
2. Script scenarios: success, failure, pending → success, duplicate webhook, signature mismatch
3. Run them in CI

## Checklist

- [ ] All states tested
- [ ] No live keys in tests

## Anti-patterns

- Testing only the happy path
