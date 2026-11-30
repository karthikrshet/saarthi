---
name: subscription-billing
description: "Subscription billing: plans, trials, proration, dunning, upgrades/downgrades and entitlement sync."
tags: [payments, business]
---

# Subscription Billing

## When to use

- SaaS billing

## Procedure

1. Model plans and entitlements separately
2. Use gateway subscriptions or mandates
3. Handle failed payments with dunning
4. Prorate upgrades
5. Sync entitlements from webhooks

## Checklist

- [ ] Grace periods defined
- [ ] Cancellations handled

## Anti-patterns

- Granting access based on client redirect
