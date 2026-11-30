"""Cross-model review: send the same diff to several providers in parallel and merge their findings."""

from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from typing import Callable, Dict, List, Optional

from .providers import LLMError, complete

REVIEW_SYSTEM = (
    "You are a senior code reviewer. Review only the diff you are given. "
    'Return JSON only: {"findings": [{"severity": "critical|high|medium|nit", "file": "path", '
    '"line": 0, "title": "short", "detail": "why it matters and how to fix"}], "verdict": "approve|changes"}. '
    "Report real problems only: correctness, security, performance, missing tests. No style nitpicks unless they hide bugs."
)

SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "nit": 3}


@dataclass
class Finding:
    severity: str
    file: str
    line: int
    title: str
    detail: str
    reviewers: List[str] = field(default_factory=list)


def parse_findings(text: str) -> dict:
    """Extract the JSON object from a model reply, tolerating code fences and surrounding prose."""
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return {"findings": [], "verdict": "unknown", "error": "no JSON in reply"}
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError as e:
        return {"findings": [], "verdict": "unknown", "error": f"invalid JSON: {e}"}
    data.setdefault("findings", [])
    data.setdefault("verdict", "unknown")
    return data


def _key(f: dict) -> tuple:
    title = re.sub(r"[^a-z0-9 ]", "", str(f.get("title", "")).lower())
    return (str(f.get("file", "")), " ".join(title.split()[:5]))


def merge(results: Dict[str, dict]) -> List[Finding]:
    """Merge per-provider findings; the same file + similar title from several reviewers becomes one finding."""
    merged: Dict[tuple, Finding] = {}
    for provider, data in results.items():
        for f in data.get("findings", []):
            k = _key(f)
            sev = str(f.get("severity", "medium")).lower()
            if k in merged:
                m = merged[k]
                m.reviewers.append(provider)
                if SEVERITY_ORDER.get(sev, 2) < SEVERITY_ORDER.get(m.severity, 2):
                    m.severity = sev
            else:
                merged[k] = Finding(sev, str(f.get("file", "")), int(f.get("line") or 0), str(f.get("title", "")), str(f.get("detail", "")), [provider])
    return sorted(merged.values(), key=lambda f: (SEVERITY_ORDER.get(f.severity, 2), -len(f.reviewers), f.file))


def review(diff: str, providers: List[str], complete_fn: Callable = complete, config: Optional[dict] = None) -> dict:
    prompt = f"Review this diff:\n\n```diff\n{diff}\n```"

    def one(p: str):
        try:
            c = complete_fn(p, prompt, REVIEW_SYSTEM, config)
            return p, parse_findings(c.text), {"input_tokens": c.input_tokens, "output_tokens": c.output_tokens, "latency_ms": c.latency_ms}
        except LLMError as e:
            return p, {"findings": [], "verdict": "error", "error": str(e)}, {}

    with ThreadPoolExecutor(max_workers=max(1, len(providers))) as pool:
        outcomes = list(pool.map(one, providers))
    results = {p: data for p, data, _ in outcomes}
    usage = {p: u for p, _, u in outcomes}
    return {"providers": providers, "results": results, "usage": usage, "merged": merge(results)}


def to_markdown(report: dict) -> str:
    lines = ["# Cross-model review", ""]
    for p, data in report["results"].items():
        status = data.get("error") or f"verdict: {data.get('verdict')}, {len(data.get('findings', []))} findings"
        lines.append(f"- **{p}** — {status}")
    lines += ["", "| Severity | Location | Finding | Raised by |", "|---|---|---|---|"]
    for f in report["merged"]:
        loc = f"{f.file}:{f.line}" if f.line else f.file
        lines.append(f"| {f.severity.upper()} | `{loc}` | **{f.title}** — {f.detail} | {', '.join(f.reviewers)} |")
    if not report["merged"]:
        lines.append("| — | — | No findings | — |")
    lines += ["", "Findings raised by more than one reviewer are listed first within each severity. Verify each against the code before acting."]
    return "\n".join(lines) + "\n"
