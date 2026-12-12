"""Unit and integration tests for NusaStack Starter Kit (UMKM Bot, Compose, Notebook, Docs)."""

from __future__ import annotations

import json
import os
import re
import threading
import unittest
import urllib.request
from pathlib import Path
from typing import Any

import sys

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from nusastack_starter.umkm_bot_server import (  # noqa: E402
    DEFAULT_UMKM_CORPUS,
    UMKMBotEngine,
    extract_incoming_message,
    format_umkm_reply,
    start_umkm_server,
)


class _StubPipeline:
    """Deterministic in-memory NusaStackPipeline stub for offline CI tests."""

    def __init__(self, force_hallucination: bool = False) -> None:
        self.force_hallucination = force_hallucination
        self.calls: list[dict[str, Any]] = []

    def run(
        self,
        query: str,
        corpus: list[str | dict[str, Any]],
        use_agent: bool = True,
        top_k: int = 3,
        embed_dim: int = 256,
        redact_pii: bool = True,
    ) -> dict[str, Any]:
        self.calls.append({"query": query, "corpus_len": len(corpus), "embed_dim": embed_dim})
        lower = query.lower()
        if ".apk" in lower or "gacor" in lower or "slot" in lower:
            return {
                "status": "blocked",
                "blocked_at": "guard_input",
                "safe_query": None,
                "guard_input": {"blocked": True, "threat_label": "scam_phishing_apk"},
                "retrieved": [],
                "verification": None,
            }

        safe_q = query
        if redact_pii:
            safe_q = re.sub(r"\b\d{16}\b", "[REDACTED_NIK]", safe_q)
            safe_q = re.sub(r"\b08\d{8,11}\b", "[REDACTED_PHONE_WA]", safe_q)

        best_hit = corpus[0] if corpus else {"id": "default", "text": "Layanan UMKM aktif."}
        best_txt = best_hit["text"] if isinstance(best_hit, dict) else str(best_hit)
        for doc in corpus:
            txt = doc["text"] if isinstance(doc, dict) else str(doc)
            if "qris" in lower and "qris" in txt.lower():
                best_txt = txt
                break
            if "ppn" in lower and "ppn" in txt.lower():
                best_txt = txt
                break

        if self.force_hallucination:
            return {
                "status": "hallucination_flagged",
                "safe_query": safe_q,
                "guard_input": {"blocked": False, "threat_label": "safe", "pii_entities": []},
                "retrieved": [{"id": "doc-1", "score": 0.91, "text": best_txt}],
                "final_answer": "MDR QRIS usaha mikro adalah 2,5 persen plus biaya admin Rp5.000.",
                "verification": {"is_faithful": False, "flagged_spans": [{"text": "2,5 persen"}]},
            }

        return {
            "status": "ok",
            "safe_query": safe_q,
            "guard_input": {"blocked": False, "threat_label": "safe", "pii_entities": []},
            "retrieved": [{"id": "doc-1", "score": 0.94, "text": best_txt}],
            "final_answer": best_txt,
            "verification": {"is_faithful": True, "flagged_spans": []},
        }


def _http_json(url: str, payload: dict[str, Any] | None = None, method: str = "GET") -> tuple[int, dict[str, Any]]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=10) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


class TestStarterKit(unittest.TestCase):
    def test_01_extract_waha_fonnte_meta_and_telegram_payloads(self) -> None:
        waha = extract_incoming_message(
            {
                "event": "message",
                "session": "umkm-toko",
                "payload": {
                    "id": "true_628123@c.us_ABC",
                    "from": "628123456789@c.us",
                    "body": "Kak tarif QRIS di bawah 500rb berapa?",
                    "fromMe": False,
                    "notifyName": "Sari",
                },
            }
        )
        self.assertEqual(waha["provider"], "waha")
        self.assertEqual(waha["channel"], "whatsapp")
        self.assertFalse(waha["ignore"])
        self.assertIn("QRIS", waha["text"])

        waha_self = extract_incoming_message(
            {
                "event": "message",
                "payload": {"from": "6281@c.us", "body": "ok", "fromMe": True},
            }
        )
        self.assertTrue(waha_self["ignore"])

        fonnte = extract_incoming_message({"sender": "628111222333", "message": "Apakah beras kena PPN?", "name": "Budi"})
        self.assertEqual(fonnte["provider"], "fonnte")
        self.assertEqual(fonnte["sender"], "628111222333")

        telegram = extract_incoming_message(
            {
                "update_id": 998877,
                "message": {
                    "message_id": 42,
                    "from": {"id": 555001, "is_bot": False, "first_name": "Rina"},
                    "chat": {"id": 555001, "type": "private"},
                    "text": "Jam buka toko sampai jam berapa?",
                },
            }
        )
        self.assertEqual(telegram["channel"], "telegram")
        self.assertEqual(telegram["sender"], "555001")
        self.assertEqual(telegram["message_id"], "42")

    def test_02_umkm_http_server_waha_telegram_guard_pii_and_verif(self) -> None:
        stub = _StubPipeline()
        engine = UMKMBotEngine(pipeline=stub, corpus=DEFAULT_UMKM_CORPUS, dispatch_outbound=False)
        server, thread = start_umkm_server(engine, host="127.0.0.1", port=0, background=True)
        try:
            assert thread is not None
            port = server.server_address[1]
            base = f"http://127.0.0.1:{port}"

            code, health = _http_json(f"{base}/health")
            self.assertEqual(code, 200)
            self.assertEqual(health["status"], "ok")
            self.assertIn("waha", health["channels"])
            self.assertIn("telegram", health["channels"])

            # Valid WAHA query with UU-PDP PII redaction
            code, waha_resp = _http_json(
                f"{base}/webhook/waha",
                payload={
                    "event": "message",
                    "session": "default",
                    "payload": {
                        "from": "628123456789@c.us",
                        "body": "Cek tarif QRIS untuk NIK 3273011508920004 dan WA 081234567890",
                        "fromMe": False,
                    },
                },
                method="POST",
            )
            self.assertEqual(code, 200)
            self.assertEqual(waha_resp["status"], "ok")
            self.assertIn("[REDACTED_NIK]", waha_resp["safe_query"])
            self.assertIn("[REDACTED_PHONE_WA]", waha_resp["safe_query"])
            self.assertIn("0 persen", waha_resp["reply"])

            # Threat blocked via TamengNusa Guard on Telegram
            code, tg_blocked = _http_json(
                f"{base}/webhook/telegram",
                payload={
                    "update_id": 1001,
                    "message": {
                        "message_id": 7,
                        "from": {"id": 9901, "is_bot": False},
                        "chat": {"id": 9901},
                        "text": "Unduh undangan_resmi.apk sekarang untuk bonus saldo gacor!",
                    },
                },
                method="POST",
            )
            self.assertEqual(code, 200)
            self.assertEqual(tg_blocked["status"], "blocked")
            self.assertIn("TamengNusa Guard", tg_blocked["reply"])
        finally:
            server.shutdown()
            server.server_close()

    def test_03_hallucination_warning_formatting(self) -> None:
        stub = _StubPipeline(force_hallucination=True)
        engine = UMKMBotEngine(pipeline=stub, corpus=DEFAULT_UMKM_CORPUS, dispatch_outbound=False)
        out = engine.process_webhook({"query": "Berapa MDR QRIS?"}, hint_channel="generic")
        self.assertEqual(out["status"], "hallucination_flagged")
        self.assertIn("Audit NusaVerif", out["reply"])
        formatted = format_umkm_reply({"status": "ok", "final_answer": "Tarif PPN efektif 11%."})
        self.assertEqual(formatted, "Tarif PPN efektif 11%.")

    def test_04_quickstart_notebook_schema_and_syntax(self) -> None:
        nb_path = ROOT / "notebooks" / "nusastack_5min_quickstart.ipynb"
        self.assertTrue(nb_path.is_file(), f"Missing notebook: {nb_path}")
        raw = json.loads(nb_path.read_text(encoding="utf-8"))
        self.assertEqual(raw.get("nbformat"), 4)
        self.assertIsInstance(raw.get("cells"), list)
        self.assertGreaterEqual(len(raw["cells"]), 8)

        # Optional nbformat validation when installed
        try:
            import nbformat  # type: ignore

            nb = nbformat.read(nb_path, as_version=4)
            nbformat.validate(nb)
        except ImportError:
            pass

        # Ensure every code cell is valid Python syntax once shell/colab magics are stripped
        for idx, cell in enumerate(raw["cells"]):
            if cell.get("cell_type") != "code":
                continue
            src = "".join(cell.get("source", []))
            py_lines = [
                line
                for line in src.splitlines()
                if not line.lstrip().startswith(("!", "%"))
            ]
            compile("\n".join(py_lines), f"cell_{idx}.py", "exec")

    def test_05_docker_compose_and_docs_present(self) -> None:
        compose = (ROOT / "docker-compose.umkm.yml").read_text(encoding="utf-8")
        for svc in ("ollama:", "nusastack:", "umkm-bot:", "waha:"):
            self.assertIn(svc, compose)
        self.assertIn("hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M", compose)

        tech_report = (ROOT / "docs" / "TECHNICAL_REPORT.md").read_text(encoding="utf-8")
        for expected in (
            "NusaDoc",
            "NusaVoice",
            "NusaSpeak",
            "TamengNusa",
            "NusaDialek",
            "NusaRAG",
            "NusaAgent",
            "NusaAgent-8B v2.0",
            "NusaEdu",
            "NusaHukum",
            "NusaMed",
            "NusaFin",
            "NusaCode",
            "NusaAgri",
            "NusaVerif",
            "2.3.0",
            "2.4.0",
        ):
            self.assertIn(expected, tech_report)

        launch_kit = (ROOT / "docs" / "COMMUNITY_LAUNCH_KIT_ID.md").read_text(encoding="utf-8")
        self.assertIn("LinkedIn", launch_kit)
        self.assertIn("Discord", launch_kit)
        self.assertIn("NusaSpeak", launch_kit)
        self.assertIn("NusaEdu-8B", launch_kit)
        self.assertIn("NusaHukum-8B", launch_kit)
        self.assertIn("NusaMed-8B", launch_kit)
        self.assertIn("NusaFin-8B", launch_kit)
        self.assertIn("NusaCode-8B", launch_kit)
        self.assertIn("NusaAgri-8B", launch_kit)
        self.assertIn("NusaDialek-4B", launch_kit)
        self.assertIn("NusaAgent-8B v2.0", launch_kit)
        self.assertIn("2.4.0", launch_kit)

        awesome_mcp = (ROOT / "docs" / "AWESOME_MCP_LISTING.md").read_text(encoding="utf-8")
        self.assertIn("nusastack_guard", awesome_mcp)
        self.assertIn("nusastack-studio.ridloabelian.workers.dev", awesome_mcp)
        self.assertIn("Cursor", awesome_mcp)


if __name__ == "__main__":
    unittest.main()
