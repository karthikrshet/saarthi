"""Provider adapters over plain HTTPS (urllib). One function per provider, one shared result type."""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Dict, Optional

DEFAULT_CONFIG = Path(__file__).resolve().parents[3] / "config" / "saarthi.default.json"


FALLBACK = {
    "providers": {
        "anthropic": {"model": "claude-sonnet-5-5", "env": "ANTHROPIC_API_KEY"},
        "openai": {"model": "gpt-5", "env": "OPENAI_API_KEY"},
        "gemini": {"model": "gemini-2.5-pro", "env": "GEMINI_API_KEY"},
        "ollama": {"model": "qwen2.5-coder:14b", "baseUrl": "http://localhost:11434"},
    },
    "timeoutSeconds": 120,
    "maxOutputTokens": 4096,
}


class LLMError(RuntimeError):
    """Raised when a provider call fails after retries, with the provider name and HTTP status if any."""

    def __init__(self, provider: str, message: str, status: Optional[int] = None):
        super().__init__(f"{provider}: {message}")
        self.provider = provider
        self.status = status


@dataclass
class Completion:
    provider: str
    model: str
    text: str
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: int = 0
    raw: dict = field(default_factory=dict, repr=False)


def load_config(path: Optional[Path] = None) -> dict:
    """Read the `llm` section of the Saarthi config, then apply SAARTHI_<PROVIDER>_MODEL overrides."""
    cfg_path = Path(path) if path else DEFAULT_CONFIG
    try:
        cfg = json.loads(cfg_path.read_text(encoding="utf-8")).get("llm", {})
    except FileNotFoundError:
        # Installed from PyPI without the repo: use built-in defaults (override with env vars).
        cfg = json.loads(json.dumps(FALLBACK))
    providers = cfg.setdefault("providers", {})
    env_names = {"anthropic": "SAARTHI_CLAUDE_MODEL", "openai": "SAARTHI_OPENAI_MODEL", "gemini": "SAARTHI_GEMINI_MODEL", "ollama": "SAARTHI_OLLAMA_MODEL"}
    for name, env in env_names.items():
        if os.environ.get(env):
            providers.setdefault(name, {})["model"] = os.environ[env]
    if os.environ.get("OLLAMA_BASE_URL"):
        providers.setdefault("ollama", {})["baseUrl"] = os.environ["OLLAMA_BASE_URL"]
    return cfg


# --- transport -------------------------------------------------------------------------------

Transport = Callable[[str, dict, dict, int], dict]


def http_post(url: str, headers: dict, body: dict, timeout: int) -> dict:
    if not url.startswith(("https://", "http://")):
        raise LLMError("transport", f"refusing non-HTTP URL: {url}")
    data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"content-type": "application/json", **headers}, method="POST")  # noqa: S310 - scheme checked
    with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310 - scheme checked
        return json.loads(resp.read().decode("utf-8"))


def _with_retries(provider: str, fn: Callable[[], dict], attempts: int = 3) -> dict:
    delay = 1.0
    for i in range(attempts):
        try:
            return fn()
        except urllib.error.HTTPError as e:
            retryable = e.code in (408, 429, 500, 502, 503, 504, 529)
            if not retryable or i == attempts - 1:
                detail = e.read().decode("utf-8", "replace")[:300] if hasattr(e, "read") else ""
                raise LLMError(provider, f"HTTP {e.code} {detail}", e.code) from e
        except urllib.error.URLError as e:
            if i == attempts - 1:
                raise LLMError(provider, f"network error: {e.reason}") from e
        time.sleep(delay)
        delay *= 2
    raise LLMError(provider, "unreachable")


def _key(env: str, provider: str) -> str:
    value = os.environ.get(env, "")
    if not value:
        raise LLMError(provider, f"{env} is not set")
    return value


# --- providers ---------------------------------------------------------------------------------


def _anthropic(prompt: str, system: str, cfg: dict, opts: dict, post: Transport) -> Completion:
    body = {"model": cfg["model"], "max_tokens": opts["max_tokens"], "messages": [{"role": "user", "content": prompt}]}
    if system:
        body["system"] = system
    headers = {"x-api-key": _key(cfg.get("env", "ANTHROPIC_API_KEY"), "anthropic"), "anthropic-version": "2023-06-01"}
    data = _with_retries("anthropic", lambda: post("https://api.anthropic.com/v1/messages", headers, body, opts["timeout"]))
    text = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
    usage = data.get("usage", {})
    return Completion("anthropic", cfg["model"], text, usage.get("input_tokens", 0), usage.get("output_tokens", 0), raw=data)


def _openai(prompt: str, system: str, cfg: dict, opts: dict, post: Transport) -> Completion:
    messages = ([{"role": "system", "content": system}] if system else []) + [{"role": "user", "content": prompt}]
    body = {"model": cfg["model"], "messages": messages, "max_completion_tokens": opts["max_tokens"]}
    headers = {"authorization": f"Bearer {_key(cfg.get('env', 'OPENAI_API_KEY'), 'openai')}"}
    base = cfg.get("baseUrl", "https://api.openai.com/v1").rstrip("/")
    data = _with_retries("openai", lambda: post(f"{base}/chat/completions", headers, body, opts["timeout"]))
    text = data["choices"][0]["message"].get("content") or ""
    usage = data.get("usage", {})
    return Completion("openai", cfg["model"], text, usage.get("prompt_tokens", 0), usage.get("completion_tokens", 0), raw=data)


def _gemini(prompt: str, system: str, cfg: dict, opts: dict, post: Transport) -> Completion:
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}], "generationConfig": {"maxOutputTokens": opts["max_tokens"]}}
    if system:
        body["systemInstruction"] = {"parts": [{"text": system}]}
    headers = {"x-goog-api-key": _key(cfg.get("env", "GEMINI_API_KEY"), "gemini")}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{cfg['model']}:generateContent"
    data = _with_retries("gemini", lambda: post(url, headers, body, opts["timeout"]))
    cands = data.get("candidates") or []
    if not cands:
        raise LLMError("gemini", f"no candidates (promptFeedback: {data.get('promptFeedback')})")
    text = "".join(p.get("text", "") for p in cands[0].get("content", {}).get("parts", []))
    usage = data.get("usageMetadata", {})
    return Completion("gemini", cfg["model"], text, usage.get("promptTokenCount", 0), usage.get("candidatesTokenCount", 0), raw=data)


def _ollama(prompt: str, system: str, cfg: dict, opts: dict, post: Transport) -> Completion:
    messages = ([{"role": "system", "content": system}] if system else []) + [{"role": "user", "content": prompt}]
    base = cfg.get("baseUrl", "http://localhost:11434").rstrip("/")
    body = {"model": cfg["model"], "messages": messages, "stream": False}
    data = _with_retries("ollama", lambda: post(f"{base}/api/chat", {}, body, opts["timeout"]))
    return Completion("ollama", cfg["model"], data.get("message", {}).get("content", ""), data.get("prompt_eval_count", 0), data.get("eval_count", 0), raw=data)


PROVIDERS: Dict[str, Callable[..., Completion]] = {"anthropic": _anthropic, "openai": _openai, "gemini": _gemini, "ollama": _ollama}


def available_providers(config: Optional[dict] = None) -> list:
    """Providers that are configured and have credentials (Ollama counts if configured; reachability is checked on call)."""
    cfg = config or load_config()
    out = []
    for name, pcfg in cfg.get("providers", {}).items():
        if name not in PROVIDERS:
            continue
        if name == "ollama" or os.environ.get(pcfg.get("env", "")):
            out.append(name)
    return out


def complete(provider: str, prompt: str, system: str = "", config: Optional[dict] = None, post: Transport = http_post) -> Completion:
    """Call one provider. `post` is injectable for tests and for custom transports (proxies, recorders)."""
    if provider not in PROVIDERS:
        raise LLMError(provider, f"unknown provider; choose one of {', '.join(PROVIDERS)}")
    cfg = config or load_config()
    pcfg = cfg.get("providers", {}).get(provider)
    if not pcfg or not pcfg.get("model"):
        raise LLMError(provider, "no model configured")
    opts = {"max_tokens": int(cfg.get("maxOutputTokens", 4096)), "timeout": int(cfg.get("timeoutSeconds", 120))}
    started = time.monotonic()
    result = PROVIDERS[provider](prompt, system, pcfg, opts, post)
    result.latency_ms = int((time.monotonic() - started) * 1000)
    return result
