---
description: Test webhook handlers for signature, duplicates, ordering and replay
argument-hint: "[endpoint]"
tags: [payments, testing]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **webhook-auditor** agent and follow the **webhook-handling** skill.

1. List webhook endpoints
2. Write tests for valid, invalid signature, duplicate and out-of-order events
3. Run them against a local emulator or sandbox

Finish with a short summary: what changed, how it was verified, and anything left open.
