---
name: kyc-data-handling
description: "Handle KYC and identity data (PAN, Aadhaar, bank details) safely: minimisation, masking, encryption, consent and retention."
tags: [fintech-india, security]
---

# Kyc Data Handling

## When to use

- Onboarding flows with identity verification

## Procedure

1. Collect the minimum required
2. Use licensed KYC providers
3. Never store full Aadhaar numbers; store masked or reference IDs
4. Encrypt at rest with key management
5. Log access
6. Define retention and deletion

## Checklist

- [ ] Masking in UI and logs
- [ ] Consent recorded

## Anti-patterns

- Storing document images in public buckets
