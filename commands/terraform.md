---
description: Write or review Terraform and produce a plan summary
argument-hint: "[change]"
tags: [devops, cloud]
---

Target: $ARGUMENTS

Delegate the heavy lifting to the **terraform-engineer** agent and follow the **terraform-patterns** skill.

1. Edit modules
2. Run fmt/validate/tflint/plan
3. Summarise add/change/destroy; never apply without approval

Finish with a short summary: what changed, how it was verified, and anything left open.
