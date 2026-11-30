---
name: grpc-design
description: "gRPC/protobuf service design: messages, backward compatibility, deadlines and errors."
tags: [api, backend]
---

# Grpc Design

## When to use

- Internal service-to-service APIs

## Procedure

1. Design messages for evolution (never reuse field numbers)
2. Set deadlines on every call
3. Use status codes correctly
4. Generate clients; lint with buf

## Checklist

- [ ] buf breaking passes

## Anti-patterns

- Renumbering fields
