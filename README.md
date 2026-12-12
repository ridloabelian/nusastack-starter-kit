# NusaStack Starter Kit (`ridloabelian/nusastack-starter-kit` `v1.3.0`)

[![CI](https://github.com/ridloabelian/nusastack-starter-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/ridloabelian/nusastack-starter-kit/actions/workflows/ci.yml)
[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/ridloabelian/nusastack-starter-kit/blob/main/notebooks/nusastack_5min_quickstart.ipynb)
[![HF Collection](https://img.shields.io/badge/HF%20Collection-NusaStack%2015%20Models-yellow)](https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032)
[![Web Studio](https://img.shields.io/badge/Cloudflare-Web%20Studio-orange)](https://nusastack-studio.ridloabelian.workers.dev)
[![Live API](https://img.shields.io/badge/HF%20Space-nusastack--live--api-green)](https://huggingface.co/spaces/ridloabelian/nusastack-live-api)
[![Leaderboard](https://img.shields.io/badge/HF%20Space-nusabench--leaderboard-blue)](https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard)
[![License](https://img.shields.io/badge/License-Apache--2.0-lightgrey)](./LICENSE)

Starter kit produksi berdaulat bahasa Indonesia untuk membangun asisten AI UMKM, spesialis vertikal (Hukum, Medis Primer/IGD, Keuangan & Text-to-SQL, GovTech Code v2, Agronomi/Maritim v2), orkestrator MCP multi-step (**`NusaAgent-8B v2.0`**), dan pipeline RAG **15-model** patuh **UU PDP No. 27/2022** dalam hitungan menit di atas [`nusastack>=2.4.0`](https://pypi.org/project/nusastack/2.4.0/) dan image GHCR `ghcr.io/ridloabelian/nusastack:2.4.0`.

---

## Apa Saja Isi Starter Kit `v1.3.0` Ini?

1. **Notebook Colab 5 Menit** ([`notebooks/nusastack_5min_quickstart.ipynb`](./notebooks/nusastack_5min_quickstart.ipynb))
   - Uji coba `pip install "nusastack>=2.3.0"`, `nusastack doctor` & `nusastack init`, **TamengNusa Guard & Redaksi PII**, **NusaDialek-4B Normalizer (8 Bahasa Daerah)**, **NusaRAG 8K Matryoshka**, **NusaVerif Span Auditor**, **NusaVoice ASR**, **NusaSpeak TTS Normalizer**, **Vertical Specialist Router & Guards (`NusaVerticalRouter` & `NusaSpecialistAdvisor`: 8 domain incl. `code` & `agri`)**, dan **1-Click Ollama GGUF** (`NusaAgent-4B`, `NusaEdu-8B`, `NusaHukum-8B`, `NusaMed-8B`, `NusaFin-8B`, `NusaCode-8B`, `NusaAgri-8B`, `NusaDialek-4B`).
2. **Bot CS UMKM WhatsApp (WAHA / Fonnte / Meta Cloud) & Telegram** ([`src/nusastack_starter/umkm_bot_server.py`](./src/nusastack_starter/umkm_bot_server.py))
   - Server webhook Python stdlib tanpa ketergantungan berat dengan korpus UMKM bawaan (QRIS MDR, PPh Final PP 55/2022, PPN 2025 PMK 131/2024, kebijakan keamanan UU-PDP & anti-`.apk`).
3. **Stack Docker Compose 1-Perintah** ([`docker-compose.umkm.yml`](./docker-compose.umkm.yml))
   - Menjalankan `ollama` + `ghcr.io/ridloabelian/nusastack:2.3.0` (`:8765`, termasuk `POST /v1/specialists/route`, `POST /v1/specialists/consult`, `POST /v1/audio/speech` & `POST /v1/dialect/normalize`) + `umkm-bot` (`:8790`) + profil opsional `waha` (`:3000`).
4. **Laporan Teknis, MCP Listing & Kit Peluncuran Komunitas**
   - [`docs/TECHNICAL_REPORT.md`](./docs/TECHNICAL_REPORT.md) — Laporan teknis bergaya arXiv mencakup arsitektur 15 model, metodologi *clean-room zero-leakage* (`NusaBench 1.0`), kepatuhan UU PDP, penemuan kuantisasi selektif ModernBERT `GeGLU`, dan tabel benchmark terukur.
   - [`docs/COMMUNITY_LAUNCH_KIT_ID.md`](./docs/COMMUNITY_LAUNCH_KIT_ID.md) — Artikel HF Community, post LinkedIn, utas X/Twitter, dan pengumuman Discord/Telegram siap publikasi untuk rilis `v2.4.0` (`15` Model).
   - [`docs/AWESOME_MCP_LISTING.md`](./docs/AWESOME_MCP_LISTING.md) — Metadata direktori MCP & snippet konfigurasi Claude Desktop, Cursor, VS Code MCP, dan Antigravity CLI.
5. **One-Click Cross-Platform Bundler (`nusastack bundle`):**
   - Hasilkan installer otomatis Linux/macOS (`install.sh`), Windows PowerShell (`install.ps1`), `docker-compose.yml`, dan `mcp_clients_bundle.json` melalui `nusastack bundle --profile edge|umkm|govtech|agri|developer|full --os all`.

---

## Quickstart 1-Klik Ollama Standalone GGUF (9 Model LLM/VLM)

```bash
# 1. NusaAgent-4B (Edge 4B Tool-Calling, Rupiah Shorthand, Abstention & Anti-Injection):
ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M

# 2. NusaAgent-8B v2.0 (8B Multi-Step MCP & Sovereign Tool Orchestrator):
ollama run hf.co/ridloabelian/nusaagent-v2-qwen3-8b-gguf:Q4_K_M

# 2. NusaEdu-8B (Tutor UTBK-SNBT, CPNS/PPPK, Kurikulum Merdeka & OSN STEM):
ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M

# 3. NusaHukum-8B (UU PDP 27/2022, KUHP 2026, Pesangon/PKWT, Pajak & Anti-Pasal Fiktif):
ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M

# 4. NusaMed-8B (Triase IGD, Alur BPJS/FKTP, Dosis Klinis/IDAI & Keamanan Obat BPOM):
ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M

# 5. NusaFin-8B (SAK EMKM, Pajak UMKM PP 55/2022 & Coretax, QRIS/KUR & Text-to-SQL):
ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M

# 6. NusaCode-8B (GovTech CoreTax, QRIS EMVCo/BI-SNAP, SATUSEHAT FHIR, SQLite & UU-PDP Security):
ollama run hf.co/ridloabelian/nusacode-qwen3-8b-gguf:Q4_K_M

# 7. NusaAgri-8B (Agronomi PHT/IPM, Pupuk/Irigasi, Akuakultur Bioflok/Vaname & Maritim BMKG):
ollama run hf.co/ridloabelian/nusaagri-qwen3-8b-gguf:Q4_K_M

# 8. NusaDialek-4B (8 Bahasa Daerah Nusantara & Konversi Register Ngoko/Krama/Lemes):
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

- **Web Studio Interaktif:** [`nusastack-studio.ridloabelian.workers.dev`](https://nusastack-studio.ridloabelian.workers.dev)
- **Koleksi Resmi Hugging Face (15 Model):** [`NusaStack — Sovereign Indonesian AI Ecosystem`](https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032)
- **NusaBench Leaderboard:** [`ridloabelian/nusabench-leaderboard`](https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard)
- **Unified WASM Playground:** [`ridloabelian/nusastack-playground`](https://huggingface.co/spaces/ridloabelian/nusastack-playground)
- **Portfolio Hub:** [`ridloabelian/ecosystem-hub`](https://huggingface.co/spaces/ridloabelian/ecosystem-hub)
- **Core SDK & PyPI:** [`github.com/ridloabelian/nusastack`](https://github.com/ridloabelian/nusastack) (`pip install "nusastack>=2.4.0"`, 17 repositori ekosistem)
