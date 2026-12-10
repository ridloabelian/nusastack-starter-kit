# NusaStack Community Launch Kit (Bahasa Indonesia)

Kumpulan materi siap publikasi untuk peluncuran **NusaStack v2.2.0 (`12` Model Terverifikasi)**, **Starter Kit UMKM `v1.1.0`**, **6 Model 1-Click Ollama GGUF**, **Koleksi Resmi Hugging Face**, dan **NusaBench Leaderboard**.  
*(Semua angka di bawah diverifikasi langsung dari berkas `eval_metrics.json` dan audit clean-room masing-masing repositori.)*

---

## 1. Artikel Hugging Face Community / Blog

**Judul:** *NusaStack v2.2: Ekosistem 12 Model AI Berdaulat Bahasa Indonesia Tanpa PyTorch (Hukum, Medis Primer, Keuangan/SQL, ONNX + WASM + 6 Ollama GGUF)*

Implementasi AI untuk UMKM, edukasi, hukum, layanan kesehatan primer, dan instansi publik di Indonesia sering gagal di titik yang sama:
1. Model encoder berbahasa Inggris atau encoder 512 token memotong dokumen regulasi 800+ kata sebelum paragraf jawaban.
2. Data pribadi warga (`NIK`, `NPWP`, `BPJS`, nomor WhatsApp) berisiko bocor ke API pihak ketiga tanpa penyamaran UU PDP No. 27/2022.
3. Model generik mengarang nomor pasal fiktif, melewatkan tanda bahaya IGD, atau menghasilkan kueri SQL mutasi yang berisiko merusak database usaha.

Untuk menjawab masalah ini, kami merilis **NusaStack v2.2.0 (`12` Model Terverifikasi)** dalam **Koleksi Resmi Hugging Face** (`https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032`) berlisensi terbuka (`Apache-2.0` / `MIT`):
- **Stage 0a (`NusaDoc v2`):** OCR dokumen pindaian & foto kamera 3D across `9` genre (`80.86%` exact record / `97.81%` field acc di `n=324` dokumen).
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
  Keenam LLM GGUF tersedia **1-klik via Ollama**:
  ```bash
  ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M
  ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M
  ```
- **Stage 3 (`NusaVerif`):** Auditor halusinasi tingkat-token hingga `2.048` token (`255.71 MB` `C5` INT8 ONNX, `0.0000` token flip rate, `0.9824` Span-F1 di `nusaverif-bench`).

**Coba Sekarang dalam 5 Menit:**
- Koleksi Resmi HF: `https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032`
- SDK Python (`numpy + onnxruntime`): `pip install nusastack==2.2.0`
- Starter Kit & Bot WA/Telegram UMKM (`v1.1.0`): `github.com/ridloabelian/nusastack-starter-kit`
- Leaderboard Interaktif: `huggingface.co/spaces/ridloabelian/nusabench-leaderboard`
- WASM Playground (100% di browser): `huggingface.co/spaces/ridloabelian/nusastack-playground`

---

## 2. Post LinkedIn (Profesional / Builder Indonesia)

Hari ini ekosistem AI terbuka berbahasa Indonesia bertambah lengkap: **NusaStack v2.2.0 (12 Model Terverifikasi)** & **Starter Kit UMKM v1.1.0** resmi live di PyPI & Hugging Face! 🇮🇩

Selama membangun AI untuk UMKM, pendidikan, hukum, dan layanan kesehatan primer di Indonesia, tantangan terbesarnya bukan sekadar ukuran model—melainkan **kepatuhan UU PDP**, **keamanan domain kritis**, dan **kemampuan jalan lokal tanpa GPU mahal**:

✅ `pip install nusastack==2.2.0` — Python SDK *zero-PyTorch* + OpenAI-compatible REST (`/v1/specialists/route`, `/v1/specialists/consult`, `/v1/audio/speech`, `/v1/dialect/normalize`) & **11 MCP tools**
✅ **3 Model Spesialis Vertikal 8B Baru (`Qwen3-8B` LoRA + GGUF 1-Klik Ollama):**
  • **NusaHukum-8B (`68.61%` exact, `97.78%` tolak pasal fiktif):** UU PDP 27/2022 (`96.67%`), KUHP 2026, Pesangon/PKWT, Pajak & Kontrak
  • **NusaMed-8B (`75.83%` exact, `100%` recall IGD):** Triase `GAWAT_DARURAT_IGD`, alur BPJS FKTP, kalkulasi dosis anak/eGFR & BPOM
  • **NusaFin-8B (`63.06%` exact, `66.67%` live `sqlite3` SQL):** SAK EMKM, PPh Final PP 55/2022, rekonsiliasi QRIS/KUR & `100%` anti-pinjol ilegal
✅ **Router & Guard Deterministik Bawaan (`NusaVerticalRouter` & `NusaSpecialistAdvisor`):** Peringatan segera `GAWAT_DARURAT_IGD`, checker sitasi pasal fiktif, dan eksekutor SQLite `SELECT`-only dengan `set_authorizer`!
✅ **9 Model Inti Sebelumnya Tetap Tersemat SHA-256:** `NusaDoc v2`, `NusaVoice`, `NusaSpeak` (MIT TTS), `TamengNusa`, `NusaDialek-4B`, `NusaRAG`, `NusaAgent-4B`, `NusaEdu-8B`, `NusaVerif`.

🔗 Koleksi Resmi HF (48 Artefak): https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032
🔗 Starter Kit v1.1.0: https://github.com/ridloabelian/nusastack-starter-kit
🔗 Leaderboard NusaBench: https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard

#OpenSourceAI #IndonesianNLP #UUPDP #LegalTech #HealthTech #FinTech #UMKM #Ollama #ONNX

---

## 3. Utas X / Twitter Thread (5 Tweet Siap Posting)

**Tweet 1/5:**
🇮🇩 Ekosistem AI berdaulat Indonesia lengkap kini hadir: **NusaStack v2.2.0 (12 Model Terverifikasi)** & **Starter Kit v1.1.0** resmi rilis di PyPI + Koleksi Resmi Hugging Face!

Sekarang lengkap dengan spesialis **Hukum (`NusaHukum-8B`)**, **Medis Primer (`NusaMed-8B`)**, & **Keuangan/SQL (`NusaFin-8B`)**! 🧵👇

**Tweet 2/5:**
⚖️ **NusaHukum-8B (`37.50% -> 68.61%`, `99.72%` Bahasa ID):**
- `96.67%` di UU-PDP 27/2022 & `97.78%` penolakan pasal fiktif!
- Dilengkapi `check_statutory_citations()` di SDK Python untuk memeriksa batas pasal UU/PP/PMK secara deterministik.
- `ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M`

**Tweet 3/5:**
🩺 **NusaMed-8B (`29.17% -> 75.83%`, `100%` Recall IGD):**
- Triase `GAWAT_DARURAT_IGD` (100% recall), alur rujukan BPJS FKTP (`80%`), dosis pediatrik & keamanan obat BPOM (`93.33%` safety abstention).
- SDK `detect_medical_red_flags()` otomatis memicu peringatan IGD/112/119 tanpa menunggu LLM!
- `ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M`

**Tweet 4/5:**
💹 **NusaFin-8B (`13.89% -> 63.06%`, `66.67%` Live SQLite Exec):**
- Akuntansi SAK EMKM, PPh PP 55/2022 & Coretax, rekonsiliasi QRIS/KUR & `100%` abstention pinjol/ponzi.
- `validate_readonly_sql()` + `execute_readonly_sqlite()` memastikan kueri SQL hanya `SELECT`-only!
- `ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M`

**Tweet 5/5:**
🚀 Coba semua 12 model dalam 5 menit:
• `pip install nusastack==2.2.0` (11 MCP tools + router vertikal)
• Koleksi HF (12 model, dataset & Space): https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032
• Starter Kit v1.1.0: https://github.com/ridloabelian/nusastack-starter-kit
• Leaderboard: https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard

---

## 4. Pengumuman Discord / Telegram Komunitas AI Indonesia

Halo teman-teman komunitas AI Indonesia! 👋🇮🇩

**NusaStack v2.2.0 (`12` Model Terverifikasi)** & **Starter Kit v1.1.0** (`Apache-2.0` / `MIT`) sudah live di PyPI dan Hugging Face Collection resmi!

📦 **Apa yang baru di v2.2.0 (`12` Model):**
1. **3 Spesialis Vertikal 8B Baru (1-Klik Ollama `Q4_K_M` GGUF):**
   - `ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M` (`68.61%` exact, `96.67%` UU-PDP, `97.78%` tolak pasal fiktif)
   - `ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M` (`75.83%` exact, `100%` red-flag IGD recall, `93.33%` safety abstention)
   - `ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M` (`63.06%` exact, `66.67%` live `sqlite3` Text-to-SQL execution, `100%` ID purity)
   *(Melengkapi `NusaAgent-4B`, `NusaEdu-8B`, `NusaDialek-4B`, plus `NusaDoc v2`, `NusaVoice`, `NusaSpeak`, `TamengNusa`, `NusaRAG`, dan `NusaVerif`!)*
2. **Router & Guard Vertikal Zero-PyTorch (`nusastack.specialists`):**
   - `POST /v1/specialists/route` & `POST /v1/specialists/consult` + **11 MCP tools**
   - Detektor `GAWAT_DARURAT_IGD`, validator pasal fiktif, dan eksekutor `sqlite3` `SELECT`-only.
3. **Koleksi Resmi Hugging Face (48 item):** https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032
4. **Starter Kit v1.1.0 + Notebook Colab 5 Menit:** https://github.com/ridloabelian/nusastack-starter-kit
5. **Leaderboard 12 Model:** https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard
