# NusaStack Community Launch Kit (Bahasa Indonesia)

Kumpulan materi siap publikasi untuk peluncuran **NusaStack v2.1.0 (`9` Model Terverifikasi)**, **Starter Kit UMKM `v1.0.0`**, **1-Click Ollama GGUF**, dan **NusaBench Leaderboard**.  
*(Semua angka di bawah diverifikasi langsung dari berkas `eval_metrics.json` dan audit clean-room masing-masing repositori.)*

---

## 1. Artikel Hugging Face Community / Blog

**Judul:** *NusaStack: Ekosistem AI Berdaulat Bahasa Indonesia Tanpa PyTorch (ONNX + WASM + 1-Click Ollama GGUF + Bot UMKM UU-PDP)*

Implementasi AI untuk UMKM dan layanan publik di Indonesia sering gagal di titik yang sama:
1. Model encoder berbahasa Inggris atau encoder 512 token memotong dokumen regulasi 800+ kata sebelum paragraf jawaban.
2. Data pribadi warga (`NIK`, `NPWP`, `BPJS`, nomor WhatsApp) berisiko bocor ke API pihak ketiga tanpa penyamaran UU PDP No. 27/2022.
3. Model 4B standar sering mengarang argumen tool (`hallucinated arguments`) saat parameter belum lengkap atau teperdaya *indirect prompt injection*.

Untuk menjawab masalah ini, kami merilis **NusaStack** sebagai paket lengkap berlisensi terbuka (`Apache-2.0` / `MIT`):
- **Stage 0a (`NusaDoc v2`):** OCR dokumen pindaian & foto kamera 3D across `9` genre (`80.86%` exact record / `97.81%` field acc di `n=324` dokumen).
- **Stage 0b (`NusaVoice`):** Whisper-Small `QUInt8` ONNX (`93.5 + 300.23 MB`) dengan Inverse Text Normalization (`91.65%` entity ITN recall, `99.24%` telepon UMKM).
- **Stage 0c (`NusaSpeak v1.0`):** Neural TTS Indonesia berlisensi **MIT** (`SpeechT5` + `HiFi-GAN` ONNX) + normalizer Rupiah/tanggal/romawi/akronim; menurunkan WER round-trip `64.61% -> 33.73%` (`-30.88 pp`) & menaikkan *entity recall* `6.76×` (`4.94% -> 33.37%`, `n=300`).
- **Stage 1 (`TamengNusa`):** Guardrail anti-judol, phishing `.apk`, pinjol ilegal, dan reduksi 7 entitas PII UU-PDP (`135.11 MB` ONNX, `0.9756` Macro-F1; Stage-2 Qwen3-4B `0.9967` Macro-F1).
- **Stage 1.5 (`NusaDialek-4B`):** Adaptor 8 bahasa daerah (Jawa Ngoko/Krama Inggil, Sunda Loma/Lemes, Minang, Bali, Batak, Bugis, Banjar, Betawi) dengan `100%` JSON code-switch, `0.9773` Norm-ID F1 & akurasi register `11.25% -> 70.00%` (`n=400`).
- **Stage 2 (`NusaRAG`):** Retriever asimetris 8K Matryoshka (`162.85 MB` Selective INT8 ONNX, `0.9946` cosine parity, `26.4 ms/query` CPU) + Reranker `0.6B`.
- **Stage 2.5 (`NusaAgent-4B` & `NusaEdu-8B`):**
  - `NusaAgent-4B` *tool-calling* (`99.76%` overall success, `100.0%` abstention & tahan *prompt injection*, `n=420`).
  - `NusaEdu-8B` tutor UTBK-SNBT/CPNS/STEM terverifikasi `sympy` (`42.78% -> 69.72%` exact acc, `99.44%` kemurnian Bahasa Indonesia, `n=360`).
  Keduanya tersedia **1-klik via Ollama**:
  ```bash
  ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M
  ```
- **Stage 3 (`NusaVerif`):** Auditor halusinasi tingkat-token hingga `2.048` token (`255.71 MB` `C5` INT8 ONNX, `0.0000` token flip rate, `0.9824` Span-F1 di `nusaverif-bench`).

**Coba Sekarang dalam 5 Menit:**
- SDK Python (`numpy + onnxruntime`): `pip install nusastack==2.1.0`
- Starter Kit & Bot WA/Telegram UMKM: `github.com/ridloabelian/nusastack-starter-kit`
- Leaderboard Interaktif: `huggingface.co/spaces/ridloabelian/nusabench-leaderboard`
- WASM Playground (100% di browser): `huggingface.co/spaces/ridloabelian/nusastack-playground`

---

## 2. Post LinkedIn (Profesional / Builder Indonesia)

Kenapa banyak proyek RAG & AI CS di Indonesia gagal saat masuk produksi UMKM atau instansi?

Bukan karena kekurangan LLM besar, tapi karena 4 hal mendasar:
1️⃣ **Privasi UU PDP No. 27/2022:** NIK, NPWP, BPJS, dan nomor WA pelanggan tidak boleh lewat begitu saja tanpa redaksi otomatis.
2️⃣ **Serangan Siber Lokal:** Promosi judol tersamar Unicode homoglyph, penipuan file `.apk`, dan pinjol ilegal.
3️⃣ **Dokumen Panjang & Angka Rupiah:** Regulasi pajak/BPJS >660 kata terpotong encoder 512 token, dan singkatan seperti `16jt` sering salah di-parse jadi angka bulat.
4️⃣ **Biaya GPU:** UMKM butuh pipeline yang bisa jalan di CPU murah, Docker Compose, atau langsung di browser WASM.

Hari ini kami membuka **NusaStack v2.1.0 (9 Model Terverifikasi)** & **NusaStack Starter Kit v1.0.0** (`Apache-2.0` / `MIT`):
✅ `pip install nusastack==2.1.0` — Python SDK *zero-PyTorch* + server OpenAI-compatible REST (`/v1/audio/speech`, `/v1/dialect/normalize`, `/v1/chat/completions`) & 9-tool MCP JSON-RPC 2.0
✅ **3 Model GGUF Standalone 1-Klik Ollama:** `NusaAgent-4B` (`99.76%` tool-call & `100%` anti-injection), `NusaEdu-8B` (`69.72%` exact UTBK/CPNS/STEM & `99.44%` Bahasa Indonesia), & `NusaDialek-4B` (8 bahasa daerah Nusantara, `100%` JSON code-switch)
✅ **Suara Penuh ASR & TTS Komersial-Aman (`MIT`):** `NusaVoice` + `NusaSpeak` (WER TTS `64.61% -> 33.73%`, normalizer Rupiah/akronim deterministik)
✅ Bot Customer Service **WhatsApp (WAHA / Fonnte) & Telegram** siap jalan pakai `docker compose -f docker-compose.umkm.yml up -d`
✅ Notebook Google Colab Quickstart 5 Menit + Laporan Teknis lengkap & Leaderboard `NusaBench`

🔗 Starter Kit & UMKM Bot: https://github.com/ridloabelian/nusastack-starter-kit
🔗 Leaderboard NusaBench: https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard
🔗 Playground Browser WASM: https://huggingface.co/spaces/ridloabelian/nusastack-playground

Masukan dari engineer, pemilik UMKM, dan peneliti NLP Indonesia sangat terbuka! 🇮🇩

#OpenSourceAI #IndonesianNLP #UUPDP #RAG #UMKM #EdgeAI #Ollama #ONNX

---

## 3. Utas X / Twitter Thread (5 Tweet Siap Posting)

**Tweet 1/5:**
🇮🇩 Mau bikin AI CS UMKM atau RAG dokumen Indonesia yang patuh UU-PDP, anti-judol/APK phishing, jalan di CPU tanpa PyTorch, dan bisa 1-klik Ollama?

Kenalin **NusaStack v2.1.0 (9 Model)** & **Starter Kit v1.0.0** — dari OCR 9-genre, ASR/TTS MIT, guardrail UU-PDP, 8 bahasa daerah, RAG 8K, tutor UTBK/CPNS, sampai audit halusinasi! 🧵👇

**Tweet 2/5:**
🛡️ **Masalah #1: Keamanan & UU-PDP**
`TamengNusa` (`135.11 MB` QUInt8 ONNX, ~77.8 ms di CPU) otomatis menyaring promo judol obfuscated, link `.apk` palsu, & pinjol ilegal—plus menyamarkan 7 entitas PII (`NIK`, `NPWP`, `BPJS`, `PHONE_WA`, dll) sebelum masuk ke LLM (`0.9756` Macro-F1 ONNX).

**Tweet 3/5:**
🔎 **Masalah #2: Konteks Panjang & Halusinasi Angka**
`NusaRAG` (`162.85 MB` INT8 ONNX, Matryoshka `384->64d`) menembus jebakan regulasi >=660 kata (`0.7163` nDCG@10 vs `0.0488` encoder 128-tok), lalu `NusaVerif` (`255.71 MB` `C5` INT8 ONNX) mengaudit klaim jawaban per span (`0.9611–0.9824` Span-F1).

**Tweet 4/5:**
🦙 **1-Click Sovereign LLM via Ollama + 8 Bahasa Daerah:**
Tiga model standalone GGUF siap jalan lokal:
- `ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M` (`99.76%` tool-calling, `100%` anti-injection)
- `ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M` (`+26.94 pp` UTBK/CPNS/STEM)
- `ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M` (8 bahasa daerah + register Ngoko/Krama/Lemes)
Plus `NusaSpeak` MIT Neural TTS (`pip install nusastack==2.1.0`).

**Tweet 5/5:**
🚀 Langsung coba dalam 5 menit:
• SDK: `pip install nusastack`
• Bot WA (WAHA/Fonnte) & Telegram UMKM + Colab Notebook: https://github.com/ridloabelian/nusastack-starter-kit
• Leaderboard: https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard
• WASM Demo: https://huggingface.co/spaces/ridloabelian/nusastack-playground

---

## 4. Pengumuman Discord / Telegram Komunitas AI Indonesia

Halo teman-teman komunitas AI Indonesia! 👋🇮🇩

Buat yang lagi bangun chatbot UMKM, RAG dokumen pajak/BPJS/regulasi, atau eksperimen AI lokal berdaulat bahasa Indonesia, kami baru rilis **NusaStack Starter Kit** (Apache-2.0) biar semua bisa langsung nyoba dalam < 5 menit:

📦 **Yang langsung siap dipakai:**
1. **1-Click Ollama Standalone GGUF (`NusaAgent-4B`, `NusaEdu-8B`, `NusaDialek-4B`):**
   - `ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M` (`16jt -> 16000000`, `100%` abstention & anti-injection di `n=420` uji unseen)
   - `ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M` (UTBK-SNBT, CPNS & STEM, `69.72%` exact & `99.44%` Bahasa Indonesia)
   - `ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M` (8 bahasa daerah Nusantara & konversi Ngoko/Krama/Lemes)
   *(Plus `NusaSpeak` TTS komersial-aman MIT & 9 MCP tools via `pip install nusastack==2.1.0`)*
2. **Bot CS UMKM WhatsApp (WAHA / Fonnte / Meta Cloud) & Telegram:**
   Langsung jalan via `docker compose -f docker-compose.umkm.yml up -d` — sudah terhubung ke TamengNusa Guard (blokir judol/APK & redaksi NIK/WA UU-PDP), NusaRAG, dan NusaVerif.
3. **Notebook Colab 5 Menit:** `notebooks/nusastack_5min_quickstart.ipynb` di repo Starter Kit.
4. **Leaderboard Interaktif NusaBench:** Bandingkan skor *Base vs Fine-Tuned vs ONNX/GGUF*, footprint RAM/ukuran, dan latensi CPU di `https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard`.

🔗 **Repo Starter Kit:** https://github.com/ridloabelian/nusastack-starter-kit
🔗 **Core SDK & MCP Server (`pip install nusastack`):** https://github.com/ridloabelian/nusastack

Silakan fork, uji di skenario masing-masing, atau buka issue kalau butuh integrasi tambahan!
