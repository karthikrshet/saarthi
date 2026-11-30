---
description: Integrate a payment gateway end to end (orders, verification, webhooks, refunds)
argument-hint: "[razorpay|stripe|phonepe|cashfree]"
tags: [payments]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **payments-integrator** agent and follow the **payment-gateway-integration** skill.

1. Confirm gateway and API version
2. Implement server-side order creation
3. Verify signatures
4. Implement idempotent webhooks
5. Add refunds and reconciliation
6. Test success, failure, pending and duplicate webhook

Finish with a short summary: what changed, how it was verified, and anything left open.
