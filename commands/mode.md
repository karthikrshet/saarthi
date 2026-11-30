---
description: "Switch the session into a context mode (dev, review, research, debug, incident, teach, ship)"
argument-hint: "<mode>"
tags: [core, context]
---

Switch to the **$ARGUMENTS** context mode.

1. Read `.saarthi/contexts/$ARGUMENTS.md` (or run `saarthi context show $ARGUMENTS`).
2. If the mode does not exist, list the available modes with `saarthi context list` and ask which one to use.
3. Follow that mode's instructions for the rest of the session, until the user switches mode again.
4. Confirm the switch in one line: the mode name and the one rule that changes most.
