# NusaStack Community Launch Kit (Bahasa Indonesia)

Kumpulan materi siap publikasi untuk peluncuran **NusaStack v2.4.0 (`15` Model Terverifikasi — Wave 6)**, **Starter Kit UMKM `v1.3.0`**, **NusaStack Web Studio (`https://nusastack-studio.ridloabelian.workers.dev`)**, **Live Edge API (`https://nusastack-edge-api.ridloabelian.workers.dev`)**, **GHCR Container (`ghcr.io/ridloabelian/nusastack:2.4.0`)**, **NusaBench 1.0 (`ridloabelian/nusabench`)**, dan **Koleksi Resmi Hugging Face**.

*(Catatan rilis Wave 5 `v2.3.0` tetap tersedia sebagai baseline terukur di bawah).*

---

## 1. Artikel Hugging Face Community / Blog

**Judul:** *NusaStack v2.3: Ekosistem 14 Model AI Berdaulat Indonesia (NusaCode-8B, NusaAgri-8B, NusaDoc v3.0 12 Genre, Live CPU API Space & CLI Wizard)*

Implementasi AI untuk UMKM, edukasi, hukum, layanan kesehatan primer, dan instansi publik di Indonesia sering gagal di titik yang sama:
1. Model encoder berbahasa Inggris atau encoder 512 token memotong dokumen regulasi 800+ kata sebelum paragraf jawaban.
2. Data pribadi warga (`NIK`, `NPWP`, `BPJS`, nomor WhatsApp) berisiko bocor ke API pihak ketiga tanpa penyamaran UU PDP No. 27/2022.
3. Model generik mengarang nomor pasal fiktif, melewatkan tanda bahaya IGD, atau menghasilkan kueri SQL mutasi yang berisiko merusak database usaha.

Untuk menjawab masalah ini, kami merilis **NusaStack v2.3.0 (`14` Model Terverifikasi)** dalam **Koleksi Resmi Hugging Face** (`https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032`) berlisensi terbuka (`Apache-2.0` / `MIT`):
- **Stage 0a (`NusaDoc v3.0`):** Upgrade ke `Qwen3-VL-8B` LoRA + multimodal `Q4_K_M`/`mmproj-f16` GGUF untuk **`12` genre dokumen Indonesia** (`+ formulir_tulisan_tangan, hasil_lab_medis, grafik_infografis_bps`: `3.01% -> 95.14%` exact acc, `99.52%` field acc, `99.31%` line items, `n=432`).
- **Stage 0b (`NusaVoice`):** Whisper-Small `QUInt8` ONNX (`93.5 + 300.23 MB`) dengan Inverse Text Normalization (`91.65%` entity ITN recall, `99.24%` telepon UMKM).
- **Stage 0c (`NusaSpeak v1.0`):** Neural TTS Indonesia berlisensi **MIT** (`SpeechT5` + `HiFi-GAN` ONNX) + normalizer Rupiah/tanggal/romawi/akronim; menurunkan WER round-trip `64.61% -> 33.73%` (`-30.88 pp`) & menaikkan *entity recall* `6.76×` (`4.94% -> 33.37%`, `n=300`).
- **Stage 1 (`TamengNusa`):** Guardrail anti-judol, phishing `.apk`, pinjol ilegal, dan reduksi 7 entitas PII UU-PDP (`135.11 MB` ONNX, `0.9756` Macro-F1; Stage-2 Qwen3-4B `0.9967` Macro-F1).
- **Stage 1.5 (`NusaDialek-4B`):** Adaptor 8 bahasa daerah (Jawa Ngoko/Krama Inggil, Sunda Loma/Lemes, Minang, Bali, Batak, Bugis, Banjar, Betawi) dengan `100%` JSON code-switch, `0.9773` Norm-ID F1 & akurasi register `11.25% -> 70.00%` (`n=400`).
- **Stage 2 (`NusaRAG`):** Retriever asimetris 8K Matryoshka (`162.85 MB` Selective INT8 ONNX, `0.9946` cosine parity, `26.4 ms/query` CPU) + Reranker `0.6B`.
- **Stage 2.5 (`NusaAgent-4B`, `NusaEdu-8B`, `NusaHukum-8B`, `NusaMed-8B`, `NusaFin-8B`):**
  - `NusaAgent-4B`: *tool-calling* enterprise (`99.76%` overall success, `100.0%` abstention & anti-injection, `n=420`).
  - `NusaEdu-8B`: tutor UTBK-SNBT/CPNS/STEM terverifikasi `sympy` (`42.78% -> 69.72%` exact acc, `99.44%` kemurnian Bahasa Indonesia, `n=360`).
  - `NusaHukum-8B`: penalaran regulasi UU-PDP (`96.67%`), KUHP 2026 (`66.67%`), Cipta Kerja/Pajak/Perdata & tolak pasal fiktif (`97.78%` penolakan fiktif, `68.61%` exact acc, `99.72%` ID purity, `n=360`).
  - `NusaMed-8B`: triase `GAWAT_DARURAT_IGD` (`100.00%` recall), alur BPJS FKTP (`80.00%`), dosis klinis (`70.00%`), edukasi Kemenkes (`83.33%`) & penolakan resep berisiko (`93.33%` safety abstention, `75.83%` exact acc, `n=360`).
  - `NusaFin-8B`: akuntansi SAK EMKM, PP 55/2022 & Coretax, rekonsiliasi QRIS/KUR & live `sqlite3` Text-to-SQL (`0.00% -> 66.67%` SQL execution, `13.89% -> 63.06%` exact acc, `100.00%` fraud/OJK abstention & ID purity, `n=360`).
  - `NusaCode-8B`: rekayasa software GovTech Indonesia (CoreTax, QRIS EMVCo/BI-SNAP, SATUSEHAT FHIR, SQLite analytics & patch keamanan UU-PDP: `26.11% -> 48.89%` exec pass, `18.33% -> 58.33%` SQLite3 exec, `100%` ID purity, `n=360`).
  - `NusaAgri-8B`: agronomi PHT/IPM, kalkulasi pupuk/dolomit/irigasi, perikanan bioflok/vaname, maritim BMKG & pascapanen (`52.78% -> 60.56%` exact, `11.67% -> 91.67%` IPM JSON, `55.00% -> 78.33%` safety refusal, `99.72%` ID purity, `n=360`).
  Semua LLM GGUF tersedia **1-klik via Ollama**:
  ```bash
  ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusacode-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusaagri-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M
  ```
- **Stage 3 (`NusaVerif`):** Auditor halusinasi tingkat-token hingga `2.048` token (`255.71 MB` `C5` INT8 ONNX, `0.0000` token flip rate, `0.9824` Span-F1 di `nusaverif-bench`).

**Coba Sekarang dalam 60 Detik:**
- Live Real-Time API Space: `https://huggingface.co/spaces/ridloabelian/nusastack-live-api`
- Koleksi Resmi HF: `https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032`
- SDK Python + CLI Wizard (`init` & `doctor`): `pip install nusastack==2.3.0`
- Container GHCR: `docker pull ghcr.io/ridloabelian/nusastack:2.3.0`
- Starter Kit & Bot WA/Telegram UMKM (`v1.2.0`): `github.com/ridloabelian/nusastack-starter-kit`
- Leaderboard Interaktif: `huggingface.co/spaces/ridloabelian/nusabench-leaderboard`
- WASM Playground (100% di browser): `huggingface.co/spaces/ridloabelian/nusastack-playground`

---

## 2. Post LinkedIn (Profesional / Builder Indonesia)

Hari ini ekosistem AI terbuka berbahasa Indonesia bertambah lengkap: **NusaStack v2.3.0 (14 Model Terverifikasi)**, **Live API Space (`nusastack-live-api`)**, & **Starter Kit UMKM v1.2.0** siap digunakan di PyPI, GHCR, & Hugging Face! 🇮🇩

✅ `pip install nusastack==2.3.0` + `nusastack init --preset umkm|govtech|agri|developer|full` + `nusastack doctor`
✅ `docker run -p 8765:8765 ghcr.io/ridloabelian/nusastack:2.3.0` & Live Edge API `https://nusastack-edge-api.ridloabelian.workers.dev`
✅ **NusaCode-8B (`48.89%` exec / `58.33%` SQL) & NusaAgri-8B (`60.56%` exact / `91.67%` IPM JSON) + NusaDoc v3.0 (`95.14%` exact / `99.52%` field di 12 genre)**
✅ Melengkapi **NusaHukum-8B**, **NusaMed-8B**, **NusaFin-8B**, **NusaEdu-8B**, **NusaDialek-4B**, **NusaAgent-4B**, **NusaVoice**, **NusaSpeak**, **TamengNusa**, **NusaRAG**, dan **NusaVerif**.

🔗 Koleksi Resmi HF: https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032
🔗 Live API Space: https://huggingface.co/spaces/ridloabelian/nusastack-live-api
🔗 Starter Kit v1.2.0: https://github.com/ridloabelian/nusastack-starter-kit
🔗 Leaderboard NusaBench: https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard

#OpenSourceAI #IndonesianNLP #UUPDP #GovTech #AgriTech #LegalTech #HealthTech #FinTech #Ollama #ONNX

---

## 3. Utas X / Twitter Thread & 4. Pengumuman Discord / Telegram

- **X/Twitter & Discord/Telegram Wave 5 (`v2.3.0`):** `pip install nusastack==2.3.0` · `nusastack init` · `ghcr.io/ridloabelian/nusastack:2.3.0` · Live Edge API `https://nusastack-edge-api.ridloabelian.workers.dev` · `NusaCode-8B` (`48.89%` exec / `58.33%` SQL) · `NusaAgri-8B` (`60.56%` exact / `91.67%` IPM JSON) · `NusaDoc v3.0` (`95.14%` exact / `99.52%` field, 12 genre).

---

## 5. Rilis Terbaru Wave 6 (`NusaStack v2.4.0` + `Starter Kit v1.3.0` — 15 Model)

**Judul:** *NusaStack v2.4.0: Ekosistem 15 Model AI Berdaulat Indonesia (NusaAgent-8B v2.0, NusaCode v2.0, NusaAgri v2.0, Web Studio, NusaBench 1.0 & One-Click Bundler)*

- **Web Studio Interaktif:** `https://nusastack-studio.ridloabelian.workers.dev` (Playground Edge API + Navigator 15 Model + Generator Perintah Ollama/GGUF/Docker + WASM & ArXiv `WAVE6_PENDING_ARXIV_URL`)
- **NusaAgent-8B v2.0 (`nusaagent-v2-qwen3-8b-gguf`):** Orkestrator multi-step MCP & tool-calling baru (`WAVE6_PENDING_NUSAAGENT_V2_METRICS`), mendampingi `NusaAgent-4B` di perangkat edge.
- **NusaCode-8B v2.0 (`nusacode-qwen3-8b-gguf`):** `WAVE6_PENDING_NUSACODE_V2_METRICS`.
- **NusaAgri-8B v2.0 (`nusaagri-qwen3-8b-gguf`):** `WAVE6_PENDING_NUSAAGRI_V2_METRICS`.
- **Integrasi LangChain, LlamaIndex, MCP IDE & `nusastack bundle`:** `pip install nusastack==2.4.0 && nusastack bundle --profile developer --os all` menghasilkan `install.sh` (Linux/macOS), `install.ps1` (Windows), `docker-compose.yml`, dan `mcp_clients_bundle.json` (Claude Desktop, Cursor, VS Code, Antigravity CLI). Lihat juga [`AWESOME_MCP_LISTING.md`](./AWESOME_MCP_LISTING.md).
