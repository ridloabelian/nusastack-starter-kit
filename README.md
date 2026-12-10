# NusaStack Starter Kit (`ridloabelian/nusastack-starter-kit`)

[![CI](https://github.com/ridloabelian/nusastack-starter-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/ridloabelian/nusastack-starter-kit/actions/workflows/ci.yml)
[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/ridloabelian/nusastack-starter-kit/blob/main/notebooks/nusastack_5min_quickstart.ipynb)
[![Leaderboard](https://img.shields.io/badge/HF%20Space-nusabench--leaderboard-blue)](https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard)
[![License](https://img.shields.io/badge/License-Apache--2.0-lightgrey)](./LICENSE)

Starter kit produksi berdaulat bahasa Indonesia untuk membangun asisten AI UMKM, layanan publik, dan pipeline RAG 9-model patuh **UU PDP No. 27/2022** dalam hitungan menit di atas [`nusastack>=2.1.0`](https://pypi.org/project/nusastack/).

---

## Apa Saja Isi Starter Kit Ini?

1. **Notebook Colab 5 Menit** ([`notebooks/nusastack_5min_quickstart.ipynb`](./notebooks/nusastack_5min_quickstart.ipynb))
   - Uji coba `pip install "nusastack>=2.1.0"`, **TamengNusa Guard & Redaksi PII**, **NusaDialek-4B Normalizer (8 Bahasa Daerah)**, **NusaRAG 8K Matryoshka**, **NusaVerif Span Auditor**, **NusaVoice ASR**, **NusaSpeak TTS Normalizer**, dan **1-Click Ollama GGUF** (`NusaAgent-4B`, `NusaEdu-8B`, `NusaDialek-4B`).
2. **Bot CS UMKM WhatsApp (WAHA / Fonnte / Meta Cloud) & Telegram** ([`src/nusastack_starter/umkm_bot_server.py`](./src/nusastack_starter/umkm_bot_server.py))
   - Server webhook Python stdlib tanpa ketergantungan berat dengan korpus UMKM bawaan (QRIS MDR, PPh Final PP 55/2022, PPN 2025 PMK 131/2024, kebijakan keamanan UU-PDP & anti-`.apk`).
3. **Stack Docker Compose 1-Perintah** ([`docker-compose.umkm.yml`](./docker-compose.umkm.yml))
   - Menjalankan `ollama` + `nusastack` (`:8765`, termasuk `POST /v1/audio/speech` & `POST /v1/dialect/normalize`) + `umkm-bot` (`:8790`) + profil opsional `waha` (`:3000`).
4. **Laporan Teknis & Kit Peluncuran Komunitas**
   - [`docs/TECHNICAL_REPORT.md`](./docs/TECHNICAL_REPORT.md) — Laporan teknis bergaya arXiv mencakup arsitektur 9 model, metodologi *clean-room zero-leakage*, kepatuhan UU PDP, penemuan kuantisasi selektif ModernBERT `GeGLU`, dan tabel benchmark terukur seluruh 9 proyek.
   - [`docs/COMMUNITY_LAUNCH_KIT_ID.md`](./docs/COMMUNITY_LAUNCH_KIT_ID.md) — Artikel HF Community, post LinkedIn, utas X/Twitter, dan pengumuman Discord/Telegram siap publikasi.

---

## Quickstart 1-Klik Ollama Standalone GGUF

```bash
# 1. NusaAgent-4B (Tool-Calling, Rupiah Shorthand, Abstention & Anti-Injection):
ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M

# 2. NusaEdu-8B (Tutor UTBK-SNBT, CPNS/PPPK, Kurikulum Merdeka & OSN STEM):
ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M

# 3. NusaDialek-4B (8 Bahasa Daerah Nusantara & Konversi Register Ngoko/Krama/Lemes):
ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M
```

---

## Menjalankan Bot CS UMKM Secara Lokal

```bash
pip install -e .
nusastack-umkm-bot --host 127.0.0.1 --port 8790
```

Atau jalankan stack Docker lengkap:

```bash
docker compose -f docker-compose.umkm.yml up -d
# Aktifkan juga WAHA WhatsApp HTTP API lokal:
docker compose -f docker-compose.umkm.yml --profile waha up -d
```

### Endpoint Webhook UMKM Bot (`:8790`)
- `GET /health` — status layanan & jumlah dokumen korpus
- `POST /webhook/waha` — webhook WAHA (`event: message`)
- `POST /webhook/fonnte` — webhook Fonnte (`sender`, `message`)
- `GET` & `POST /webhook/whatsapp` — verifikasi & pesan Meta WhatsApp Cloud API
- `POST /webhook/telegram` — webhook Telegram Bot API (`update_id`, `message`)
- `POST /chat` — uji lokal kueri JSON (`{"query": "..."}`)

---

## Pengujian Lokal

```bash
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=src python3 -m pytest -v
```

---

## Ekosistem & Leaderboard

- **NusaBench Leaderboard:** [`ridloabelian/nusabench-leaderboard`](https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard)
- **Unified WASM Playground:** [`ridloabelian/nusastack-playground`](https://huggingface.co/spaces/ridloabelian/nusastack-playground)
- **Portfolio Hub:** [`ridloabelian/ecosystem-hub`](https://huggingface.co/spaces/ridloabelian/ecosystem-hub)
- **Core SDK & PyPI:** [`github.com/ridloabelian/nusastack`](https://github.com/ridloabelian/nusastack) (`pip install "nusastack>=2.1.0"`, lihat tabel lengkap 11 repositori di repo inti)
