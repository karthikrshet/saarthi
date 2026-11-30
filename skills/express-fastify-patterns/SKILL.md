---
name: express-fastify-patterns
description: "Node HTTP services with Express or Fastify: routing, validation, error middleware, graceful shutdown."
tags: [typescript, backend]
---

# Express Fastify Patterns

## When to use

- Node APIs

## Procedure

1. Validate with schemas
2. Central error handler
3. Graceful shutdown on SIGTERM
4. Timeouts on outbound calls
5. Security headers (helmet)

## Checklist

- [ ] Unhandled rejections logged and fatal

## Anti-patterns

- Async errors not passed to next() in Express 4
