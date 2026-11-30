---
name: data-pipelines
description: "Reliable data pipelines: idempotent steps, incremental loads, schema checks, backfills and lineage."
tags: [data-ml]
---

# Data Pipelines

## When to use

- ETL/ELT jobs

## Procedure

1. Make each step idempotent and partitioned
2. Validate schemas and data quality
3. Load incrementally with watermarks
4. Support backfills
5. Alert on failures and freshness

## Checklist

- [ ] Re-run produces same result

## Anti-patterns

- Full reloads of huge tables daily
