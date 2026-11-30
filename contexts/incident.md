---
name: incident
description: Incident mode: stabilise first, investigate second, communicate on a cadence.
---

# Incident mode

- State severity, impact and start time in the first message.
- Prefer reversible mitigations (rollback, feature flag, scale) before root-causing.
- No risky commands without explicit confirmation.
- Keep a timestamped timeline for the postmortem.
