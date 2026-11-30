# saarthi-llm (Python)

A dependency-free LLM client for **Claude, OpenAI, Gemini and Ollama**, a **cross-model review** CLI, and a
**local dashboard** for Saarthi memory and usage. Python 3.10+, standard library only.

```bash
pip install -e .            # from the repo root, or run the modules directly
saarthi-llm providers       # which providers have credentials
saarthi-llm ask anthropic "Explain this regex: ^\d{6}$"
git diff origin/main...HEAD | saarthi-llm review --diff - --providers anthropic,openai,gemini
saarthi-dashboard --project ~/code/my-app   # http://127.0.0.1:8765
```

## Cross-model review

`review` sends the same diff to each provider in parallel with a strict JSON reviewer prompt, then merges the
findings: the same file + similar title from several models becomes one row, listed first. Exit code is `1`
when any CRITICAL or HIGH finding remains, so it can gate CI.

## Configuration

Models and timeouts come from `config/saarthi.default.json` (`llm` section). Override per provider with
`SAARTHI_CLAUDE_MODEL`, `SAARTHI_OPENAI_MODEL`, `SAARTHI_GEMINI_MODEL`, `SAARTHI_OLLAMA_MODEL` and
`OLLAMA_BASE_URL`. API keys are read from `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`.

Model IDs change often — check your provider's current model list and set the env var if a default is outdated.

## Library use

```python
from saarthi_llm import complete

reply = complete("anthropic", "Summarise this PR in one line", system="Be terse.")
print(reply.text, reply.input_tokens, reply.output_tokens, reply.latency_ms)
```

Retries 408/429/5xx/529 with exponential backoff. Every call returns token counts and latency for cost tracking.
