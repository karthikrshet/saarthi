import json
import os
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "src" / "llm"))

from saarthi_llm import providers  # noqa: E402
from saarthi_llm.providers import LLMError, complete, load_config  # noqa: E402
from saarthi_llm.review import merge, parse_findings, review, to_markdown  # noqa: E402


def recorder(response):
    calls = []

    def post(url, headers, body, timeout):
        calls.append({"url": url, "headers": headers, "body": body})
        return response

    return post, calls


class ProviderTests(unittest.TestCase):
    def setUp(self):
        self.env = mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": "test-a", "OPENAI_API_KEY": "test-o", "GEMINI_API_KEY": "test-g"})
        self.env.start()
        self.cfg = load_config()

    def tearDown(self):
        self.env.stop()

    def test_anthropic_request_and_parse(self):
        post, calls = recorder({"content": [{"type": "text", "text": "hi"}], "usage": {"input_tokens": 3, "output_tokens": 1}})
        c = complete("anthropic", "hello", "sys", self.cfg, post)
        self.assertEqual(c.text, "hi")
        self.assertEqual((c.input_tokens, c.output_tokens), (3, 1))
        self.assertEqual(calls[0]["url"], "https://api.anthropic.com/v1/messages")
        self.assertEqual(calls[0]["headers"]["x-api-key"], "test-a")
        self.assertEqual(calls[0]["body"]["system"], "sys")

    def test_openai_request_and_parse(self):
        post, calls = recorder({"choices": [{"message": {"content": "ok"}}], "usage": {"prompt_tokens": 5, "completion_tokens": 2}})
        c = complete("openai", "q", "", self.cfg, post)
        self.assertEqual(c.text, "ok")
        self.assertTrue(calls[0]["url"].endswith("/chat/completions"))
        self.assertEqual(calls[0]["headers"]["authorization"], "Bearer test-o")

    def test_gemini_request_and_parse(self):
        post, calls = recorder({"candidates": [{"content": {"parts": [{"text": "g"}]}}], "usageMetadata": {"promptTokenCount": 4, "candidatesTokenCount": 1}})
        c = complete("gemini", "q", "s", self.cfg, post)
        self.assertEqual(c.text, "g")
        self.assertIn(":generateContent", calls[0]["url"])
        self.assertEqual(calls[0]["body"]["systemInstruction"]["parts"][0]["text"], "s")

    def test_gemini_safety_block_raises(self):
        post, _ = recorder({"promptFeedback": {"blockReason": "SAFETY"}})
        with self.assertRaises(LLMError):
            complete("gemini", "q", "", self.cfg, post)

    def test_ollama_request_and_parse(self):
        post, calls = recorder({"message": {"content": "local"}, "prompt_eval_count": 7, "eval_count": 2})
        c = complete("ollama", "q", "", self.cfg, post)
        self.assertEqual(c.text, "local")
        self.assertTrue(calls[0]["url"].endswith("/api/chat"))

    def test_missing_key_is_a_clear_error(self):
        with mock.patch.dict(os.environ, {"ANTHROPIC_API_KEY": ""}):
            with self.assertRaisesRegex(LLMError, "ANTHROPIC_API_KEY is not set"):
                complete("anthropic", "q", "", self.cfg, recorder({})[0])

    def test_env_overrides_model(self):
        with mock.patch.dict(os.environ, {"SAARTHI_CLAUDE_MODEL": "claude-test"}):
            self.assertEqual(load_config()["providers"]["anthropic"]["model"], "claude-test")

    def test_retries_on_429_then_succeeds(self):
        import urllib.error

        attempts = {"n": 0}

        def flaky(url, headers, body, timeout):
            attempts["n"] += 1
            if attempts["n"] == 1:
                raise urllib.error.HTTPError(url, 429, "rate limited", {}, None)
            return {"content": [{"type": "text", "text": "ok"}], "usage": {}}

        with mock.patch.object(providers.time, "sleep"):
            c = complete("anthropic", "q", "", self.cfg, flaky)
        self.assertEqual(c.text, "ok")
        self.assertEqual(attempts["n"], 2)


class ReviewTests(unittest.TestCase):
    def test_parse_tolerates_fences_and_prose(self):
        data = parse_findings('Sure!\n```json\n{"findings":[{"severity":"high","file":"a.ts","title":"SQL injection"}],"verdict":"changes"}\n```')
        self.assertEqual(data["verdict"], "changes")
        self.assertEqual(len(data["findings"]), 1)

    def test_merge_combines_agreeing_reviewers_and_keeps_highest_severity(self):
        merged = merge(
            {
                "anthropic": {"findings": [{"severity": "medium", "file": "pay.ts", "line": 10, "title": "Webhook signature not verified"}]},
                "openai": {"findings": [{"severity": "critical", "file": "pay.ts", "line": 12, "title": "webhook signature not verified!"}]},
                "gemini": {"findings": [{"severity": "nit", "file": "ui.tsx", "title": "Rename variable"}]},
            }
        )
        self.assertEqual(len(merged), 2)
        self.assertEqual(merged[0].severity, "critical")
        self.assertEqual(sorted(merged[0].reviewers), ["anthropic", "openai"])

    def test_review_survives_a_failing_provider(self):
        from saarthi_llm.providers import Completion

        def fake(provider, prompt, system, config):
            if provider == "gemini":
                raise LLMError("gemini", "boom")
            return Completion(provider, "m", json.dumps({"findings": [{"severity": "high", "file": "x.py", "title": "bug"}], "verdict": "changes"}))

        report = review("diff", ["anthropic", "gemini"], complete_fn=fake)
        self.assertEqual(report["results"]["gemini"]["verdict"], "error")
        self.assertEqual(len(report["merged"]), 1)
        self.assertIn("| HIGH |", to_markdown(report))


if __name__ == "__main__":
    unittest.main()
