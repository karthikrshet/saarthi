---
name: payment-gateway-integration
description: "Integrate payment gateways (Razorpay, Stripe, PhonePe, Cashfree, PayU) safely: server-side orders, signature verification, webhooks as source of truth."
tags: [payments, backend]
---

# Payment Gateway Integration

## When to use

- Checkout, subscriptions, payouts

## Procedure

1. Create orders server-side with integer amounts in paise/cents
2. Pass an idempotency key/receipt
3. Verify signatures server-side
4. Treat webhooks as the source of truth
5. Model payment state as a state machine
6. Reconcile against settlements daily

## Example

```ts
// Razorpay: verify checkout signature (server-side)
const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
  .update(`${orderId}|${paymentId}`).digest('hex');
if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) throw new InvalidSignature();
```

## Checklist

- [ ] Keys from env
- [ ] Duplicate webhooks harmless
- [ ] Client success callback never trusted alone

## Anti-patterns

- Floating-point amounts
- Marking orders paid from the browser redirect
