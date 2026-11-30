"""Saarthi LLM: a small, dependency-free client for Claude, OpenAI, Gemini and Ollama.

Used by Saarthi's cross-model review (`saarthi-llm review`) and the local dashboard.
Standard library only, so it runs anywhere Python 3.10+ runs.
"""

from .providers import PROVIDERS, Completion, LLMError, available_providers, complete, load_config

__all__ = ["PROVIDERS", "Completion", "LLMError", "complete", "available_providers", "load_config"]
__version__ = "1.2.0"
