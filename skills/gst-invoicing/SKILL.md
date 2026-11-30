---
name: gst-invoicing
description: "GST-compliant invoices for Indian businesses: GSTIN, HSN/SAC, CGST/SGST vs IGST by place of supply, sequential numbering and e-invoicing thresholds."
tags: [payments, fintech-india, business]
---

# Gst Invoicing

## When to use

- Generating invoices for Indian customers

## Procedure

1. Capture seller and buyer GSTIN and state
2. Determine intra-state (CGST+SGST) vs inter-state (IGST) by place of supply
3. Use HSN/SAC codes
4. Generate gap-free sequential numbers per financial year
5. Check e-invoicing (IRN) applicability with a CA

## Checklist

- [ ] Totals reconcile to the paisa
- [ ] Numbering unique per FY

## Anti-patterns

- Hardcoding 18% everywhere
- Reusing invoice numbers
