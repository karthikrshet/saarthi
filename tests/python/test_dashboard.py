import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "src" / "llm"))

from saarthi_llm.dashboard import collect, render  # noqa: E402


class DashboardTests(unittest.TestCase):
    def test_collect_and_render_project_state(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            (p / ".saarthi/memory/sessions").mkdir(parents=True)
            (p / ".saarthi/cache").mkdir(parents=True)
            (p / ".saarthi/installed.json").write_text(json.dumps({"version": "1.1.0", "profile": "standard", "packs": ["payments"], "targets": ["claude"], "files": [1, 2]}))
            (p / ".saarthi/memory/instincts.jsonl").write_text(json.dumps({"text": "Use <pnpm>", "confidence": 0.9, "seen": 3}) + "\nnot json\n")
            (p / ".saarthi/memory/sessions/2026-11-30-10-00.md").write_text("# Session\n**Goal:** add refunds\n")
            (p / ".saarthi/cache/usage.jsonl").write_text(json.dumps({"input": 100, "output": 50, "cacheRead": 300}) + "\n")
            data = collect(p)
            self.assertEqual(data["installed"]["profile"], "standard")
            self.assertEqual(data["files"], 2)
            self.assertEqual(len(data["instincts"]), 1)
            self.assertEqual(data["sessions"][0]["goal"], "add refunds")
            page = render(data)
            self.assertIn("add refunds", page)
            self.assertIn("Use &lt;pnpm&gt;", page)  # escaped
            self.assertIn("75%", page)  # cache hit rate 300/(300+100)

    def test_empty_project(self):
        with tempfile.TemporaryDirectory() as d:
            page = render(collect(Path(d)))
            self.assertIn("not installed", page)


if __name__ == "__main__":
    unittest.main()
