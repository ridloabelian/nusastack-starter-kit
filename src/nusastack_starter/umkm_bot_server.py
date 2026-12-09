"""Zero-dependency UMKM Customer Service Bot (WhatsApp WAHA/Fonnte/Meta & Telegram) backed by NusaStack."""

from __future__ import annotations

import argparse
import json
import os
import threading
import urllib.error
import urllib.parse
import urllib.request
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

DEFAULT_UMKM_CORPUS: list[dict[str, str]] = [
    {
        "id": "umkm-qris-mdr",
        "title": "Tarif MDR QRIS UMKM Bank Indonesia",
        "text": (
            "Transaksi QRIS untuk usaha mikro sampai dengan Rp500.000 per transaksi dikenakan tarif "
            "Merchant Discount Rate (MDR) 0 persen, sedangkan transaksi di atas Rp500.000 dikenakan 0,3 persen. "
            "Pembayaran QRIS mendukung e-wallet dan mobile banking nasional tanpa biaya admin tambahan dari toko."
        ),
    },
    {
        "id": "umkm-pph-final",
        "title": "PP 55/2022 PPh Final UMKM 0,5% & Bebas Pajak Omzet <= 500 Juta",
        "text": (
            "Sesuai PP Nomor 55 Tahun 2022, Wajib Pajak Orang Pribadi pelaku UMKM dengan peredaran bruto "
            "hingga Rp500.000.000 dalam satu tahun pajak tidak dikenakan PPh Final. Di atas Rp500.000.000 "
            "sampai Rp4,8 miliar per tahun dikenakan tarif PPh Final 0,5 persen."
        ),
    },
    {
        "id": "umkm-ppn-2025",
        "title": "PMK 131/2024 Tarif Efektif PPN 11% Barang Non-Mewah",
        "text": (
            "Berdasarkan PMK 131 Tahun 2024 yang berlaku mulai 1 Januari 2025, barang dan jasa non-mewah "
            "menggunakan Dasar Pengenaan Pajak nilai lain 11/12 dari tarif 12 persen sehingga tarif efektif PPN "
            "tetap sebesar 11 persen. Bahan kebutuhan pokok seperti beras, telur, daging segar, dan sayur "
            "dibebaskan dari pengenaan PPN."
        ),
    },
    {
        "id": "umkm-jam-operasional-cod",
        "title": "Jam Operasional Toko, Pengiriman & Layanan COD UMKM",
        "text": (
            "Layanan CS UMKM buka Senin sampai Sabtu pukul 08.00-20.00 WIB. Pesanan sebelum pukul 15.00 WIB "
            "dikirim di hari yang sama lewat JNE, J&T, atau kurir instan. Pembayaran mendukung transfer bank "
            "resmi toko, QRIS, serta COD khusus radius 15 km dengan konfirmasi nomor WhatsApp resmi."
        ),
    },
    {
        "id": "umkm-keamanan-uu-pdp",
        "title": "Kebijakan Keamanan Data UU PDP & Anti-Penipuan APK",
        "text": (
            "Admin toko tidak pernah mengirimkan file berekstensi .apk lewat WhatsApp atau meminta OTP, PIN, "
            "foto KTP, NIK, atau NPWP di luar formulir verifikasi resmi. Seluruh percakapan pelanggan disaring "
            "dengan TamengNusa Guard dan penyamaran PII sesuai UU PDP Nomor 27 Tahun 2022."
        ),
    },
]


def load_umkm_corpus(corpus_path: str | Path | None = None) -> list[str | dict[str, Any]]:
    """Load UMKM knowledge corpus from JSON file, env var, or built-in defaults."""
    if corpus_path is not None:
        raw_text = Path(corpus_path).read_text(encoding="utf-8")
        loaded = json.loads(raw_text)
        if not isinstance(loaded, list):
            raise ValueError("UMKM corpus JSON file must contain a list of strings or passage dicts")
        return loaded

    env_json = os.environ.get("UMKM_CORPUS_JSON", "").strip()
    if env_json:
        loaded = json.loads(env_json)
        if not isinstance(loaded, list):
            raise ValueError("UMKM_CORPUS_JSON must decode to a JSON list")
        return loaded

    return [dict(item) for item in DEFAULT_UMKM_CORPUS]


def extract_incoming_message(payload: dict[str, Any], hint_channel: str | None = None) -> dict[str, Any]:
    """Normalize incoming WhatsApp (WAHA, Fonnte, Meta Cloud API) or Telegram webhook payloads."""
    if not isinstance(payload, dict):
        raise ValueError("Webhook payload must be a JSON object")

    # 1. Telegram Bot API Update object
    if hint_channel == "telegram" or ("update_id" in payload and ("message" in payload or "edited_message" in payload)):
        msg = payload.get("message") or payload.get("edited_message") or {}
        if not isinstance(msg, dict):
            raise ValueError("Invalid Telegram update message field")
        chat = msg.get("chat") or {}
        sender_obj = msg.get("from") or {}
        chat_id = str(chat.get("id") or sender_obj.get("id") or "")
        sender_name = str(sender_obj.get("username") or sender_obj.get("first_name") or chat_id or "telegram-user")
        text = str(msg.get("text") or msg.get("caption") or "").strip()
        return {
            "channel": "telegram",
            "provider": "telegram",
            "sender": chat_id,
            "sender_name": sender_name,
            "text": text,
            "ignore": bool(sender_obj.get("is_bot")) or not bool(text),
            "message_id": str(msg.get("message_id") or ""),
        }

    # 2. WAHA (WhatsApp HTTP API) webhook
    if "event" in payload and isinstance(payload.get("payload"), dict):
        inner = payload["payload"]
        event_name = str(payload.get("event") or "")
        from_me = bool(inner.get("fromMe", False))
        sender = str(inner.get("from") or inner.get("chatId") or "")
        text = str(inner.get("body") or inner.get("text") or "").strip()
        return {
            "channel": "whatsapp",
            "provider": "waha",
            "session": str(payload.get("session") or os.environ.get("WAHA_SESSION", "default")),
            "sender": sender,
            "sender_name": str(inner.get("notifyName") or sender or "waha-user"),
            "text": text,
            "ignore": from_me or (event_name not in ("message", "message.any", "")) or not bool(text),
            "message_id": str(inner.get("id") or ""),
        }

    # 3. Fonnte webhook
    if "sender" in payload and "message" in payload:
        text = str(payload["message"] or "").strip()
        sender = str(payload["sender"] or "")
        return {
            "channel": "whatsapp",
            "provider": "fonnte",
            "sender": sender,
            "sender_name": str(payload.get("name") or sender or "fonnte-user"),
            "text": text,
            "ignore": not bool(text),
            "message_id": str(payload.get("id") or ""),
        }

    # 4. Meta WhatsApp Cloud API webhook
    entries = payload.get("entry")
    if isinstance(entries, list) and entries:
        changes = entries[0].get("changes") or []
        value = changes[0].get("value") or {} if changes else {}
        messages = value.get("messages") or []
        if messages:
            msg = messages[0]
            sender = str(msg.get("from") or "")
            text = str((msg.get("text") or {}).get("body") or "").strip()
            return {
                "channel": "whatsapp",
                "provider": "meta_cloud",
                "sender": sender,
                "sender_name": sender or "whatsapp-user",
                "text": text,
                "ignore": not bool(text),
                "message_id": str(msg.get("id") or ""),
            }
        # Status callback without user text (delivered/read receipts)
        return {
            "channel": "whatsapp",
            "provider": "meta_cloud",
            "sender": "",
            "sender_name": "",
            "text": "",
            "ignore": True,
            "message_id": "",
        }

    # 5. Generic JSON test payload
    if "query" in payload or "text" in payload:
        text = str(payload.get("query") or payload.get("text") or "").strip()
        sender = str(payload.get("sender") or payload.get("chat_id") or "local-user")
        return {
            "channel": hint_channel or "generic",
            "provider": hint_channel or "generic",
            "sender": sender,
            "sender_name": str(payload.get("sender_name") or sender),
            "text": text,
            "ignore": not bool(text),
            "message_id": "",
        }

    raise ValueError("Unrecognized WhatsApp/Telegram webhook payload format")


def format_umkm_reply(pipeline_res: dict[str, Any]) -> str:
    """Format a safe, UU-PDP redacted, NusaVerif-audited Indonesian customer service reply."""
    status = str(pipeline_res.get("status") or "ok")
    if status == "blocked":
        guard_in = pipeline_res.get("guard_input") or {}
        cat = str(guard_in.get("threat_label") or "ancaman keamanan")
        return (
            f"[TamengNusa Guard] Pesan Anda ditahan karena terindikasi {cat}. "
            "Silakan hubungi admin resmi UMKM tanpa mengirim tautan mencurigakan atau berkas .apk."
        )

    answer = str(pipeline_res.get("final_answer") or pipeline_res.get("answer") or "").strip()
    if not answer:
        retrieved = pipeline_res.get("retrieved") or []
        if retrieved:
            answer = str(retrieved[0].get("text") or "").strip()
    if not answer:
        answer = (
            "Terima kasih telah menghubungi UMKM kami. Mohon informasikan pertanyaan lebih detail "
            "(produk, ongkir, pembayaran QRIS, atau faktur pajak)."
        )

    if status == "hallucination_flagged":
        return (
            "[Perlu Konfirmasi Admin · Audit NusaVerif]\n"
            f"{answer}\n\n"
            "Catatan: Sebagian informasi di luar rujukan toko dan sedang diteruskan ke admin."
        )

    return answer


class RemoteNusaStackClient:
    """HTTP adapter delegating `/v1/pipeline` calls to a running `nusastack serve` instance."""

    def __init__(self, base_url: str, timeout: float = 60.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def run(
        self,
        query: str,
        corpus: list[str | dict[str, Any]],
        use_agent: bool = True,
        top_k: int = 3,
        embed_dim: int = 256,
        redact_pii: bool = True,
    ) -> dict[str, Any]:
        payload = {
            "query": query,
            "corpus": corpus,
            "use_agent": use_agent,
            "top_k": top_k,
            "dim": embed_dim,
            "redact_pii": redact_pii,
        }
        req = urllib.request.Request(
            f"{self.base_url}/v1/pipeline",
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))


class UMKMBotEngine:
    """Orchestrates incoming WhatsApp/Telegram queries through NusaStack Guard -> RAG -> Agent -> Verif."""

    def __init__(
        self,
        pipeline: Any | None = None,
        corpus: list[str | dict[str, Any]] | None = None,
        nusastack_url: str | None = None,
        use_agent: bool = True,
        top_k: int = 3,
        embed_dim: int = 256,
        dispatch_outbound: bool = True,
    ) -> None:
        self.corpus = corpus if corpus is not None else load_umkm_corpus()
        self.use_agent = use_agent
        self.top_k = top_k
        self.embed_dim = embed_dim
        self.dispatch_outbound = dispatch_outbound

        if pipeline is not None:
            self._pipeline = pipeline
        else:
            remote_url = nusastack_url or os.environ.get("NUSASTACK_URL", "").strip()
            if remote_url:
                self._pipeline = RemoteNusaStackClient(remote_url)
            else:
                from nusastack import NusaStackPipeline

                self._pipeline = NusaStackPipeline(
                    agent_mode=os.environ.get("NUSASTACK_AGENT_MODE", "auto"),
                    agent_model=os.environ.get("NUSASTACK_AGENT_MODEL", "nusaagent"),
                    embed_dim=embed_dim,
                )

    def handle_query(self, query: str, corpus_override: list[str | dict[str, Any]] | None = None) -> dict[str, Any]:
        active_corpus = corpus_override if corpus_override is not None else self.corpus
        res = self._pipeline.run(
            query=query,
            corpus=active_corpus,
            use_agent=self.use_agent,
            top_k=self.top_k,
            embed_dim=self.embed_dim,
            redact_pii=True,
        )
        reply = format_umkm_reply(res)
        return {"reply": reply, "pipeline": res}

    def send_outbound(self, parsed: dict[str, Any], reply_text: str) -> dict[str, Any] | None:
        if not self.dispatch_outbound or not reply_text:
            return None

        provider = parsed.get("provider")
        recipient = str(parsed.get("sender") or "")
        if not recipient:
            return None

        if provider == "waha":
            waha_url = os.environ.get("WAHA_API_URL", "").strip().rstrip("/")
            if not waha_url:
                return None
            headers = {"Content-Type": "application/json"}
            waha_key = os.environ.get("WAHA_API_KEY", "").strip()
            if waha_key:
                headers["X-Api-Key"] = waha_key
            body = json.dumps(
                {
                    "chatId": recipient,
                    "text": reply_text,
                    "session": parsed.get("session") or os.environ.get("WAHA_SESSION", "default"),
                },
                ensure_ascii=False,
            ).encode("utf-8")
            req = urllib.request.Request(f"{waha_url}/api/sendText", data=body, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))

        if provider == "fonnte":
            fonnte_tok = os.environ.get("FONNTE_TOKEN", "").strip()
            if not fonnte_tok:
                return None
            form = urllib.parse.urlencode({"target": recipient, "message": reply_text}).encode("utf-8")
            req = urllib.request.Request(
                "https://api.fonnte.com/send",
                data=form,
                headers={"Authorization": fonnte_tok},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))

        if provider == "meta_cloud":
            wa_tok = os.environ.get("WA_CLOUD_TOKEN", "").strip()
            phone_id = os.environ.get("WA_PHONE_NUMBER_ID", "").strip()
            if not (wa_tok and phone_id):
                return None
            body = json.dumps(
                {
                    "messaging_product": "whatsapp",
                    "to": recipient,
                    "type": "text",
                    "text": {"body": reply_text},
                },
                ensure_ascii=False,
            ).encode("utf-8")
            req = urllib.request.Request(
                f"https://graph.facebook.com/v21.0/{phone_id}/messages",
                data=body,
                headers={"Content-Type": "application/json", "Authorization": f"Bearer {wa_tok}"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))

        if provider == "telegram":
            tg_tok = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
            if not tg_tok:
                return None
            tg_payload: dict[str, Any] = {"chat_id": recipient, "text": reply_text}
            if parsed.get("message_id"):
                tg_payload["reply_to_message_id"] = int(parsed["message_id"])
            req = urllib.request.Request(
                f"https://api.telegram.org/bot{tg_tok}/sendMessage",
                data=json.dumps(tg_payload, ensure_ascii=False).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))

        return None

    def process_webhook(self, payload: dict[str, Any], hint_channel: str | None = None) -> dict[str, Any]:
        parsed = extract_incoming_message(payload, hint_channel=hint_channel)
        if parsed["ignore"]:
            return {
                "ok": True,
                "ignored": True,
                "channel": parsed["channel"],
                "provider": parsed["provider"],
                "sender": parsed["sender"],
                "reply": "",
                "outbound_dispatched": False,
            }

        corpus_override = payload.get("corpus") if isinstance(payload.get("corpus"), list) else None
        result = self.handle_query(parsed["text"], corpus_override=corpus_override)
        outbound_resp = None
        outbound_error = None
        try:
            outbound_resp = self.send_outbound(parsed, result["reply"])
        except (urllib.error.URLError, urllib.error.HTTPError, OSError, ValueError) as exc:
            outbound_error = str(exc)

        pipe_res = result["pipeline"]
        return {
            "ok": True,
            "ignored": False,
            "channel": parsed["channel"],
            "provider": parsed["provider"],
            "sender": parsed["sender"],
            "safe_query": pipe_res.get("safe_query"),
            "status": pipe_res.get("status", "ok"),
            "reply": result["reply"],
            "outbound_dispatched": outbound_resp is not None,
            "outbound_error": outbound_error,
            "guard_input": pipe_res.get("guard_input"),
            "verification": pipe_res.get("verification"),
            "retrieved": pipe_res.get("retrieved", []),
        }


def _make_umkm_handler(engine: UMKMBotEngine) -> type[BaseHTTPRequestHandler]:
    verify_token = os.environ.get("WA_VERIFY_TOKEN", "nusastack-umkm-verify")

    class UMKMBotHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format: str, *args: Any) -> None:
            return

        def _send_json(self, status: int, payload: Any) -> None:
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self) -> None:
            parsed_url = urllib.parse.urlparse(self.path)
            if parsed_url.path == "/health":
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "status": "ok",
                        "service": "nusastack-umkm-bot",
                        "channels": ["waha", "fonnte", "meta_cloud", "telegram"],
                        "corpus_docs": len(engine.corpus),
                    },
                )
                return
            if parsed_url.path in ("/webhook", "/webhook/whatsapp"):
                qs = urllib.parse.parse_qs(parsed_url.query)
                if qs.get("hub.mode", [""])[0] == "subscribe" and qs.get("hub.verify_token", [""])[0] == verify_token:
                    challenge = qs.get("hub.challenge", [""])[0].encode("utf-8")
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", "text/plain; charset=utf-8")
                    self.send_header("Content-Length", str(len(challenge)))
                    self.end_headers()
                    self.wfile.write(challenge)
                    return
                self._send_json(HTTPStatus.FORBIDDEN, {"error": "Invalid webhook verify token"})
                return
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Unknown GET path: {parsed_url.path}"})

        def do_POST(self) -> None:
            parsed_url = urllib.parse.urlparse(self.path)
            channel_map = {
                "/webhook": None,
                "/webhook/whatsapp": "whatsapp",
                "/webhook/waha": "waha",
                "/webhook/fonnte": "fonnte",
                "/webhook/telegram": "telegram",
                "/chat": "generic",
            }
            if parsed_url.path not in channel_map:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Unknown POST path: {parsed_url.path}"})
                return

            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length) if length > 0 else b"{}"
                payload = json.loads(raw.decode("utf-8"))
                out = engine.process_webhook(payload, hint_channel=channel_map[parsed_url.path])
                self._send_json(HTTPStatus.OK, out)
            except (ValueError, KeyError, json.JSONDecodeError) as exc:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    return UMKMBotHandler


class _ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_umkm_server(
    engine: UMKMBotEngine,
    host: str = "127.0.0.1",
    port: int = 8790,
    background: bool = False,
) -> tuple[ThreadingHTTPServer, threading.Thread | None]:
    """Start the UMKM WhatsApp & Telegram customer-service webhook server."""
    server = _ReusableThreadingHTTPServer((host, port), _make_umkm_handler(engine))
    if background:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        return server, thread
    try:
        server.serve_forever()
    finally:
        server.server_close()
    return server, None


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="nusastack-umkm-bot",
        description="NusaStack Sovereign UMKM WhatsApp (WAHA/Fonnte/Meta) & Telegram CS Bot Server",
    )
    parser.add_argument("--host", default=os.environ.get("UMKM_BOT_HOST", "0.0.0.0"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("UMKM_BOT_PORT", "8790")))
    parser.add_argument("--nusastack-url", default=os.environ.get("NUSASTACK_URL", ""))
    parser.add_argument("--corpus-file", default=os.environ.get("UMKM_CORPUS_FILE"))
    parser.add_argument("--no-agent", action="store_true", help="Use direct retrieved passage without NusaAgent call")
    args = parser.parse_args(argv)

    corpus = load_umkm_corpus(args.corpus_file)
    engine = UMKMBotEngine(
        corpus=corpus,
        nusastack_url=args.nusastack_url or None,
        use_agent=not args.no_agent,
    )
    print(f"NusaStack UMKM Bot listening on http://{args.host}:{args.port} (/health, /webhook/waha, /webhook/fonnte, /webhook/telegram)")
    start_umkm_server(engine, host=args.host, port=args.port, background=False)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
