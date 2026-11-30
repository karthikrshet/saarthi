---
name: voice-agents
description: "Real-time voice agents (LiveKit, Pipecat, OpenAI Realtime, Gemini Live): STT \u2192 LLM \u2192 TTS latency, turn-taking and interruptions."
tags: [ai-agents]
---

# Voice Agents

## When to use

- Phone or in-app voice assistants

## Procedure

1. Budget latency per stage (target under ~800ms to first audio)
2. Use streaming STT and TTS
3. Handle barge-in and interruptions
4. Keep prompts short for speed
5. Log transcripts with consent

## Checklist

- [ ] Latency measured per stage
- [ ] Consent captured

## Anti-patterns

- Waiting for full LLM output before speaking
