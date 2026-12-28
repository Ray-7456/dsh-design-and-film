import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1] / "skills"
UI = ROOT / "frontend-design-lab-dsh"
FILM = ROOT / "agent-launch-film-dsh"


def invoke(script, *args):
    return json.loads(subprocess.check_output([sys.executable, "-X", "utf8", script, *args]))


class Skills(unittest.TestCase):
    def test_sources(self):
        rows = json.loads((UI / "data/resources.json").read_text(encoding="utf-8"))
        cats = invoke(UI / "scripts/find.py", "--categories")
        self.assertEqual(len(set(r["id"] for r in rows)), sum(cats.values()))
        self.assertEqual((len(rows), len(cats)), (451, 13))

    def test_new_scenarios(self):
        for query, expected in [("聊天审批", "chatcn"), ("多步结账", "reactaria"),
                                ("语音光球", "orbui"), ("品牌规范", "anthropic-brand-guidelines")]:
            with self.subTest(query=query):
                results = invoke(UI / "scripts/find.py", query)["results"]
                self.assertIn(expected, [r["id"] for r in results])

    def test_filter(self):
        result = invoke(UI / "scripts/find.py", "中文 排版", "--category", "交互式教程", "--limit", "2")
        self.assertTrue(0 < len(result["results"]) <= 2)
        self.assertTrue(all(r["category"] == "交互式教程" and r["url"] for r in result["results"]))
        self.assertIn("cuvii-typography", [r["id"] for r in result["results"]])

    def test_no_invented_match(self):
        result = invoke(UI / "scripts/find.py", "zzzz-no-asset-3839", "--stack", "react")
        self.assertEqual([], result["results"])

    def test_no_model_tools(self):
        plan = invoke(FILM / "scripts/preflight.py")["plan"]
        self.assertEqual(plan["visual"], "code_only")
        self.assertFalse(plan["optional_illustrations"])
        self.assertEqual(plan["sound"], "silent_captions")

    def test_recording(self):
        plan = invoke(FILM / "scripts/preflight.py", "--recording", "--has", "image_generation",
                      "--has", "screenshot", "--voice")["plan"]
        self.assertEqual(plan["visual"], "request_recording")
        self.assertFalse(plan["optional_illustrations"])
        self.assertEqual(plan["sound"], "request_voice_or_caption_draft")

    def test_capture(self):
        plan = invoke(FILM / "scripts/preflight.py", "--has", "screenshot", "--voice",
                      "--has", "speech_synthesis")["plan"]
        self.assertEqual(plan["visual"], "capture_authorized_ui")
        self.assertEqual(plan["sound"], "plan_narration")


if __name__ == "__main__":
    unittest.main()
