---
name: multimodal-inputs
description: "Handle images, PDFs, audio and video as LLM inputs: preprocessing, size limits, OCR fallbacks and cost."
tags: [ai-agents]
---

# Multimodal Inputs

## When to use

- Document understanding, screenshots, receipts, audio

## Procedure

1. Resize and compress images within model limits
2. Split long PDFs by page
3. Use OCR for scanned docs where the model struggles
4. Transcribe audio first if cheaper
5. Track cost per input type

## Checklist

- [ ] Size limits enforced

## Anti-patterns

- Sending huge raw files to the model
