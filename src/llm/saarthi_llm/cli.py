"""`saarthi-llm` command line: ask one provider, or run a cross-model review of a diff."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import asdict

from .providers import LLMError, available_providers, complete, load_config
from .review import review, to_markdown


def _read_diff(args) -> str:
    if args.diff == "-":
        return sys.stdin.read()
    if args.diff:
        with open(args.diff, encoding="utf-8") as f:
            return f.read()
    return subprocess.run(["git", "diff", args.base + "...HEAD"], capture_output=True, text=True, check=True).stdout


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="saarthi-llm", description="Provider-neutral LLM client and cross-model review.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_ask = sub.add_parser("ask", help="Send one prompt to one provider")
    p_ask.add_argument("provider", choices=["anthropic", "openai", "gemini", "ollama"])
    p_ask.add_argument("prompt")
    p_ask.add_argument("--system", default="")

    p_rev = sub.add_parser("review", help="Review a diff with several providers and merge findings")
    p_rev.add_argument("--providers", default="", help="comma list; default: every provider with credentials")
    p_rev.add_argument("--diff", default="", help="path to a diff file, or - for stdin; default: git diff BASE...HEAD")
    p_rev.add_argument("--base", default="origin/main")
    p_rev.add_argument("--json", action="store_true")

    sub.add_parser("providers", help="List configured providers that have credentials")

    args = parser.parse_args(argv)
    cfg = load_config()
    try:
        if args.cmd == "providers":
            print("\n".join(available_providers(cfg)) or "(none — set ANTHROPIC_API_KEY, OPENAI_API_KEY or GEMINI_API_KEY, or run Ollama)")
            return 0
        if args.cmd == "ask":
            c = complete(args.provider, args.prompt, args.system, cfg)
            print(c.text)
            print(f"\n[{c.provider} {c.model} · in {c.input_tokens} · out {c.output_tokens} · {c.latency_ms} ms]", file=sys.stderr)
            return 0
        providers = [p for p in args.providers.split(",") if p] or available_providers(cfg)
        if not providers:
            print("No providers available. Set an API key or start Ollama.", file=sys.stderr)
            return 2
        report = review(_read_diff(args), providers, config=cfg)
        if args.json:
            print(json.dumps({**report, "merged": [asdict(f) for f in report["merged"]]}, indent=2))
        else:
            print(to_markdown(report))
        return 1 if any(f.severity in ("critical", "high") for f in report["merged"]) else 0
    except LLMError as e:
        print(f"error: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
