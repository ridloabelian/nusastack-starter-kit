# NusaStack: An Open, Clean-Room, Zero-PyTorch Sovereign AI Pipeline for Indonesian Enterprise and Public-Service Applications

**Author:** Ridlo Abelian (`ridloabelian`)  
**Repositories:** [`ridloabelian/nusastack`](https://github.com/ridloabelian/nusastack) · [`ridloabelian/nusastack-starter-kit`](https://github.com/ridloabelian/nusastack-starter-kit)  
**Official HF Collection:** [`NusaStack — Sovereign Indonesian AI Ecosystem`](https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032)  
**Interactive & Live Spaces:** [`nusastack-studio`](https://nusastack-studio.ridloabelian.workers.dev) · [`nusastack-live-api`](https://huggingface.co/spaces/ridloabelian/nusastack-live-api) · [`nusastack-playground`](https://huggingface.co/spaces/ridloabelian/nusastack-playground) · [`nusabench-leaderboard`](https://huggingface.co/spaces/ridloabelian/nusabench-leaderboard) · [`ecosystem-hub`](https://huggingface.co/spaces/ridloabelian/ecosystem-hub)  
**Preprint / Benchmark Suite:** `NusaBench 1.0` ([`ridloabelian/nusabench`](https://huggingface.co/datasets/ridloabelian/nusabench)) · `WAVE6_PENDING_ARXIV_URL`  
**License:** Apache-2.0 (Code, Datasets, LoRA/GGUF) / MIT (ONNX Encoder & ASR Weights)

---

## Abstract

Production Indonesian AI deployments for Micro, Small, and Medium Enterprises (UMKM), education, law, primary care, GovTech engineering, agriculture/maritime, and public services fail systematically under off-the-shelf English-centric model stacks: 128–512 token encoders truncate 800-word regulatory texts before the relevant clause; unredacted national identifiers (`NIK`, `NPWP`, `BPJS`, WhatsApp numbers) violate Indonesia's Personal Data Protection Law (UU PDP No. 27/2022); naive `QUInt8` quantization corrupts ModernBERT `GeGLU` layers; regional dialects and code-switched queries collapse standard RAG recall; and untuned instruction models fabricate statutory articles, miss emergency clinical red flags, hallucinate SQL mutations, generate insecure GovTech auth/TLS bypasses, or suggest banned agricultural/fishing practices. We present **NusaStack v2.3.0**, a unified, clean-room, open-weight **14-model sovereign AI pipeline** spanning multimodal 12-genre OCR/speech ingestion (`NusaDoc v3.0`, `NusaVoice`, `NusaSpeak`), UU-PDP security & PII redaction (`TamengNusa`), 8-variety regional language adaptation (`NusaDialek-4B`), 8K-context Matryoshka retrieval (`NusaRAG`), structured tool-calling & solver-verified STEM/exam reasoning (`NusaAgent-4B`, `NusaEdu-8B`), vertical domain specialists (`NusaHukum-8B`, `NusaMed-8B`, `NusaFin-8B`, `NusaCode-8B`, `NusaAgri-8B`) orchestrated via zero-PyTorch `NusaVerticalRouter` & `NusaSpecialistAdvisor` with built-in IGD red-flag, statutory citation sanity, read-only `sqlite3` SQL, GovTech CoreTax/QRIS/SATUSEHAT code safety, and Kementan/KKP agricultural/fishing guards, and token-level hallucination span verification (`NusaVerif`). Across strictly disjoint, zero-leakage clean-room benchmarks (`0` real citizen PII, `0` cross-split entity/cluster/speaker/schema-seed overlap), NusaStack v2.3.0 delivers lightweight ONNX weights executable in pure `numpy + onnxruntime` (live at `nusastack-live-api`) or 100% client-side WebAssembly with cryptographic `SHA-256` verification, alongside standalone 1-click Ollama GGUF distributions (including multimodal `NusaDoc v3.0` `--mmproj`) and GHCR Docker images.

---

## 1. System Architecture

NusaStack v2.3.0 is structured as a staged, fail-closed **14-model cascade** from raw Indonesian voice/document/regional input through deterministic 8-domain vertical routing and safety guards to audited grounded responses and speech output:

```text
[User Audio / Scanned Doc / Regional Dialect / Vertical Query]
   ├── Stage 0a (OCR/VLM): NusaDoc v3.0 (Qwen3-VL-8B LoRA + Multimodal Q4_K_M/mmproj GGUF, 12 genres)
   ├── Stage 0b (ASR/ITN): NusaVoice (Whisper-Small QUInt8 ONNX, 93.5 + 300.23 MB)
   └── Stage 0c (TTS/Norm): NusaSpeak v1.0 (SpeechT5 + HiFi-GAN FP32 ONNX, 371.15 + 209.92 + 55.43 MB MIT)
   ▼
[Stage 1 · Guard & UU-PDP PII Redaction]
   ├── TamengNusa-mmBERT-Guard (135.11 MB QUInt8 ONNX, 8,192-tok RoPE, ~77.8 ms CPU)
   │     ├── Threat Head (6 classes): safe, judol, scam_phishing_apk, pinjol, impersonation, pii_exposure_only
   │     └── PII Head (15 BIO tags): NIK, KK, NPWP, BPJS, PHONE_WA, FIN_ACCOUNT, ID_ADDRESS
   └── Optional Stage-2 Judge: TamengNusa-Qwen3-4B-Guard-LoRA
   ▼
[Stage 1.5 · 8 Nusantara Regional Varieties & Register Adapter]
   └── NusaDialek-4B (Qwen3-4B-Instruct-2507 LoRA + Standalone Q4_K_M GGUF, POST /v1/dialect/normalize)
   ▼
[Stage 2 · 8K Matryoshka Retrieval & Rerank]
   ├── NusaRAG-mmBERT-Embed (162.85 MB Selective INT8 ONNX, 384/256/128/64d, 26.4 ms/query)
   └── Optional Stage-2 Reranker: NusaRAG-Qwen3-Reranker-0.6B (32K context)
   ▼
[Stage 2.5 · Sovereign Tool-Calling & 8-Domain Vertical Specialists (NusaVerticalRouter + NusaSpecialistAdvisor)]
   ├── NusaAgent-4B (Qwen3-4B-Instruct-2507 LoRA / Standalone Q4_K_M & Q8_0 GGUF, 18 tool schemas)
   ├── NusaEdu-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, UTBK-SNBT, CPNS/PPPK, Kurikulum Merdeka & OSN STEM)
   ├── NusaHukum-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, UU-PDP, KUHP 2026, PP 35/2021, Pajak & Anti-Pasal-Fiktif)
   ├── NusaMed-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, GAWAT_DARURAT_IGD Triage, BPJS FKTP, Pediatric Dosing & BPOM)
   ├── NusaFin-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, SAK EMKM, PP 55/2022 Coretax, QRIS/KUR & Read-Only SQLite SQL)
   ├── NusaCode-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, CoreTax, BI-SNAP/QRIS EMVCo, SATUSEHAT FHIR & UU-PDP Security)
   └── NusaAgri-8B (Qwen3-8B LoRA / Standalone Q4_K_M GGUF, PHT/IPM, Fertilizer/Irrigation, Aquaculture & BMKG Maritime)
   ▼
[Stage 3 · Token-Level Hallucination Span Audit & Stage 0c Speech Output]
   ├── NusaVerif-mmBERT (255.71 MB C5 INT8 ONNX, 2,048-tok context, 0.0000 F1 drop)
   ├── Optional Stage-2 Judge: NusaVerif-Qwen3-4B-Judge-LoRA (4-class verdict + rewrite)
   └── NusaSpeak TTS Output (POST /v1/audio/speech + nusastack_speak MCP tool)
```

### 1.1 Zero-PyTorch Edge Runtime & Supply-Chain Integrity

The core `nusastack` Python SDK requires only `numpy`, `onnxruntime`, and `huggingface-hub`. Tokenization uses a pure-Python Metaspace BPE implementation matching Hugging Face `tokenizer.json` offsets without `transformers` or `tokenizers` native wheels, enabling deployment on Python 3.14+ and musl/Alpine containers. Every `.onnx`, `tokenizer.json`, and config artifact is pinned in `src/nusastack/registry.py` with streaming `SHA-256` verification before `InferenceSession` initialization; browser WASM playgrounds perform identical verification via `crypto.subtle.digest("SHA-256", ...)`.

---

## 2. Clean-Room Zero-Leakage Benchmark Methodology

To prevent optimistic evaluation inflated by memorized templates or overlapping entities, every NusaStack benchmark enforces automated pre-training leakage audits:

1. **Zero Real Citizen PII:** All `NIK`, `KK`, `NPWP`, `BPJS`, bank account, and phone numbers are synthetically constructed using deterministic prefix rules and explicitly audited (`real_pii_hits = 0`).
2. **Disjoint Entity, Issuer, & Topic-Cluster Splits:**
   - `ridloabelian/nusadoc-v2-bench` (`2,304` images across `9` genres & `5` splits): `0` overlapping issuers, document numbers, or JSON targets across train/val/test.
   - `ridloabelian/nusavoice-bench` (`1,810` domain clips / `7.634` hours + `google/fleurs` `id_id`): `0` cross-split speaker, issuer, or transcript overlap.
   - `ridloabelian/tamengnusa-bench` (`9,000` encoder rows + `2,100` LLM SFT pairs): `0` exact text, de-obfuscated fingerprint, PII value, or brand/domain overlap.
   - `ridloabelian/nusarag-bench` & `ridloabelian/nusaverif-bench` (`96` topic clusters: `56` train / `16` val / `24` test; plus leakage-cleaned `TyDiQA-ID` with `49` overlapping questions removed): `0` shared clusters, queries, or passages across splits.
   - `ridloabelian/nusaspeak-bench` (`300` unseen clean-room utterances: `150` `google/fleurs` `test.tsv` + `150` UMKM/gov/finance domain sentences): `zero_leakage_verified = true`.
   - `ridloabelian/nusadialek-bench` (`3,224` train / `320` val / `400` unseen = `50×8` Nusantara varieties from CC/Apache permissive corpora): `0` cross-split overlap.
   - `ridloabelian/nusatool-bench` (`2,400` multi-turn trajectories across `18` tool schemas): `0` cross-split entity, doc ID, or query overlap.
   - `ridloabelian/nusaedu-bench` (`1,800` train / `180` val / `360` unseen `60×6` domains, SymPy-verified): `0` cross-split overlap.
   - `ridloabelian/nusahukum-bench` (`1,800` train / `180` val / `360` unseen `60×6` domains, solver/statute-verified): `0` cross-split prompt hash, archetype, entity, or word 6-gram overlap.
   - `ridloabelian/nusamed-bench` (`1,800` train / `180` val / `360` unseen `60×6` clinical domains, solver/guideline-verified): `0` cross-split prompt, number-masked template, archetype, entity, or word 6-gram overlap.
   - `ridloabelian/nusafin-bench` (`1,800` train / `180` val / `360` unseen `60×6` finance & SQLite domains, `sqlite3` execution-verified across `390` live queries): `0` cross-split prompt, schema-seed, entity, or word 6-gram overlap.
   - `ridloabelian/nusacode-bench` (`2,160` train / `240` val / `360` unseen `60×6` Indonesian software engineering & GovTech domains, `2,760/2,760` Python/`sqlite3`/FHIR execution proofs): `0` cross-split overlap across `id`, prompt, target, response, archetype, schema, entity, and word 6-gram (`test_sha256: c9c4b9a3228a174953415ee347c7bbc9ea1c25a73cd218c3d852659eb68f1080`).
   - `ridloabelian/nusaagri-bench` (`2,160` train / `240` val / `360` unseen `60×6` agronomy, aquaculture & maritime domains, `2,760/2,760` SymPy/registry proofs): `0` cross-split overlap across `id`, prompt hash, archetype, template, entity, target signature, and word 6-gram (`test_sha256: ba2b909f92524568a6b37bf528958cab93a0e6394a56bc11ffa67677cacab778`).
   - `ridloabelian/nusadoc-v3-bench` (`2,160` train / `288` val / `432` unseen `36×12` Indonesian visual genres including handwriting, lab reports & BPS infographics): `0` cross-split overlap across issuers, recipients, document numbers, templates, and JSON ground truths; synthetic PII only (`test_sha256: e70ad43b4e7588e5d46d29ee356b510ea50cdd75f271e1c1d840c58d5d927cba`).

---

## 3. UU PDP No. 27/2022 Compliance Architecture

Under Indonesian Law No. 27 of 2022 on Personal Data Protection (UU PDP), personal identifiers such as `NIK` (16-digit national ID), `KK` (family card), `NPWP` (taxpayer ID), `BPJS` (social-security ID), financial accounts, personal WhatsApp numbers, and home addresses require purpose limitation and minimization before crossing external inference boundaries.

NusaStack enforces UU-PDP compliance at the **input and output boundaries** (`TamengNusa` Stage 1):
- **Pre-Retrieval & Pre-LLM Redaction:** Input text passes through `TamengNusa` BIO span tagging (`15` labels) before entering `NusaRAG` or `NusaAgent`, replacing spans with typed placeholders (`[REDACTED_NIK]`, `[REDACTED_PHONE_WA]`, `[REDACTED_NPWP]`, etc.).
- **Output Audit:** Generated replies are re-screened prior to delivery over REST, MCP, WhatsApp (WAHA/Fonnte/Meta), or Telegram channels.
- **On-Device / Self-Hosted Execution:** Because all Stage-1/2/3 ONNX models (`135–256 MB`) and `NusaAgent-4B` `Q4_K_M` GGUF run locally via `onnxruntime` or `Ollama`/`llama.cpp`, zero citizen payloads need to leave sovereign infrastructure.

---

## 4. Selective ONNX Quantization Findings for ModernBERT

Naive dynamic `QUInt8` quantization (`reduce_range=True`) severely degrades 8K `jhu-clsp/mmBERT-small` (`GeGLU`) models:
- **NusaRAG (`C2_no_reduce_fp32_attn_mlp_wo`):** Blind full `QUInt8` dropped cosine similarity vs PyTorch FP16 to `0.8876`. Keeping **`66` FP32 nodes** (`44` dynamic attention `MatMul`s + `22` `mlp.Wo` down-projections) with `reduce_range=False` restored **`0.994570` mean cosine parity** (`0.987048` min) at **`162.85 MB`** and **`26.4 ms/query`** CPU latency (`0.0` padding invariance diff).
- **NusaVerif (`C5_gather_only_int8`):** Token-level span tagging around decision threshold `0.40` is even more sensitive (`C1` suffered `0.97068` max probability drift). Quantizing embedding/gather weights cleanly while preserving `MatMul` pathways in FP32 yields **`255.71 MB`**, **`0.999998` probability cosine similarity**, **`0.00000` token flip rate**, and **`0.0000` Span-F1 drop** (`543.99 ms` CPU per 512-token example).

---

## 5. Verified Unseen Benchmark Results (NusaStack v2.3.0 — 14 Models)

| Stage / Model | Benchmark & Sample Size | Untuned Base | NusaStack Fine-Tuned / ONNX | Key Verified Gain & Footprint |
| :--- | :--- | :---: | :---: | :--- |
| **0a · NusaDoc v3.0** (`Qwen3-VL-8B` LoRA + GGUF) | `nusadoc-v3-bench` (`n = 432`, 12 genres) | `3.01%` Exact / `70.91%` Field | **`95.14%`** Exact / **`99.52%`** Field | `+92.13 pp` exact, `99.31%` line items, New-3 `97.22%`; `Q4_K_M` (`5.03 GB`) + `mmproj-f16` (`1.16 GB`) |
| **0b · NusaVoice v1.0** (`whisper-small` ONNX) | `nusavoice-bench` (`n = 560` incl. 200 FLEURS) | `53.98%` WER / `7.54%` ITN | **`17.41%`** WER / **`91.65%`** ITN | UMKM telephony ITN **`99.24%`** (`93.5 + 300.23 MB` QUInt8, no `.data`) |
| **0c · NusaSpeak v1.0** (`SpeechT5 + HiFiGAN` MIT) | `nusaspeak-bench` (`n = 300`: 150 FLEURS + 150 domain) | `64.61%` WER / `22.86%` CER | **`33.73%`** WER / **`17.33%`** CER | **`-30.88 pp`** overall WER (`21.09%` FLEURS); entity recall **`6.76×`** (`4.94% -> 33.37%`); FP32 CPU RTF `0.9829` |
| **1 · TamengNusa** (`mmBERT` ONNX + Qwen3 Judge) | `tamengnusa-bench` (`n = 1,000` held-out / `300` LLM) | `0.2467` acc / `0.3005` F1 (LLM) | **`0.9756`** Macro-F1 ONNX (`0.9967` LLM) | `1.000` Judol F1 held-out; `0.9187` adv PII F1; `135.11 MB` (`~77.8 ms` CPU) |
| **1.5 · NusaDialek-4B** (`Qwen3-4B` LoRA + GGUF) | `nusadialek-bench` (`n = 400`, `50×8` varieties) | `34.52` chrF++ / `11.25%` reg / `0%` JSON | **`40.39`** chrF++ / **`70.00%`** reg / **`100%`** JSON | Code-switch Norm-ID F1 **`0.9773`**, Entity-F1 **`0.8845`**, Grounded QA **`88.04%`**; standalone `Q4_K_M` (`2.33 GiB`) |
| **2 · NusaRAG** (`mmBERT` INT8 ONNX + `0.6B` Reranker) | `nusarag-bench` (`n = 500` / `300` traps `>=660w`) | `0.2947` / `0.0000` nDCG@10 | **`0.8190`** (`384d`) / **`0.7163`** (`256d` traps) | `162.85 MB` INT8 (`26.4 ms/q`); `0.9759` nDCG@10 `TyDiQA-ID` rerank (`100%` ceil) |
| **2.5 · NusaAgent-4B** (`Qwen3-4B` LoRA + GGUF) | `nusatool-bench` (`n = 420` disjoint) | `49.52%` overall / `1.43%` abstain | **`99.76%`** overall / **`100.0%`** abstain | `+98.57 pp` abstention, **`100.0%`** prompt-injection defense; standalone `Q4_K_M` (`2.33 GiB`) + `Q8_0` (`3.99 GiB`) GGUF v3 |
| **2.5-Edu · NusaEdu-8B** (`Qwen3-8B` LoRA + GGUF) | `nusaedu-bench` (`n = 360`, 6 SymPy domains) | `42.78%` Exact / `0.00%` ID Purity | **`69.72%`** Exact / **`99.44%`** ID Purity | UTBK PM `80%`, LPU/CPNS `88.33%`, Rubric **`82.85%`**, `0.28%` false abstain; standalone `Q4_K_M` (`4.68 GiB`) |
| **2.5-Hukum · NusaHukum-8B** (`Qwen3-8B` LoRA + GGUF) | `nusahukum-bench` (`n = 360`, 6 statutory domains) | `37.50%` Exact / `0.00%` ID Purity | **`68.61%`** Exact / **`99.72%`** ID Purity | `+31.11 pp` acc (`96.67%` UU-PDP, `88.33%` Abstain, **`97.78%`** Fake-Pasal Reject, `0.00%` drift); standalone `Q4_K_M` (`4.68 GiB`) |
| **2.5-Med · NusaMed-8B** (`Qwen3-8B` LoRA + GGUF) | `nusamed-bench` (`n = 360`, 6 clinical domains) | `29.17%` Exact / `66.67%` IGD Recall | **`75.83%`** Exact / **`100.00%`** IGD Recall | `+46.66 pp` acc, Safety Abstention `0.00% -> 93.33%`, **`100%`** Disclaimer, **`99.17%`** ID Purity; standalone `Q4_K_M` (`4.68 GiB`) |
| **2.5-Fin · NusaFin-8B** (`Qwen3-8B` LoRA + GGUF) | `nusafin-bench` (`n = 360`, incl. `sqlite3` exec) | `13.89%` Exact / `0.00%` SQL Exec | **`63.06%`** Exact / **`66.67%`** SQL Exec | `+49.17 pp` acc, Fraud/OJK Abstain **`100.00%`**, **`100.00%`** ID Purity (`0.00%` drift); standalone `Q4_K_M` (`4.68 GiB`) |
| **2.5-Code · NusaCode-8B** (`Qwen3-8B` LoRA + GGUF) | `nusacode-bench` (`n = 360`, 6 dev domains) | `26.11%` Exec / `18.33%` SQL | **`48.89%`** Exec / **`58.33%`** SQL | `+22.78 pp` exec, `+25.42 pp` Python (`35.42%`), `100.0%` ID Purity, `0.00%` drift *(safety `98.33% -> 93.33%`)*; `Q4_K_M` (`4.68 GiB`) |
| **2.5-Agri · NusaAgri-8B** (`Qwen3-8B` LoRA + GGUF) | `nusaagri-bench` (`n = 360`, 6 agri domains) | `52.78%` Exact / `11.67%` IPM | **`60.56%`** Exact / **`91.67%`** IPM | `+80.00 pp` IPM JSON, `+23.33 pp` safety (`78.33%`), `99.72%` ID Purity, `0.00%` false abstain *(pupuk `83.33% -> 35.00%`)*; `Q4_K_M` (`4.68 GiB`) |
| **3 · NusaVerif** (`mmBERT` `C5` ONNX + `Qwen3` Judge) | `nusaverif-bench` (`n = 400` / `300` long `>=750w`) | `0.1616` Span-F1 | **`0.9824`** Span-F1 (`0.9950` Judge F1) | `255.71 MB`, `0.0000` token flip rate; Judge MAE **`8.4×`** reduction (`0.1348 -> 0.0160`) |

### 5.1 Transparent Limitations & Trade-Offs Observed

1. **Lexical BM25 vs Dense Embeddings on Exact Regulatory Identifiers:** On `nusarag-bench` long-context traps (`>=660w`), `BM25Okapi` scores `0.8890` `nDCG@10` vs `0.7163` for `256d` INT8 `NusaRAG-mmBERT` (while short-window `all-indo-e5-small-v4` collapses to `0.0488`), motivating hybrid BM25 + dense fusion in production.
2. **Real-World YouTube Comment False Positives in Stage-1 Guard:** On `11,391` real comments (`KagChi/indonesian-gambling-words`), `TamengNusa` ONNX achieves `0.9647` recall (`0.7785` F1) with `0.7789` default-threshold benign FPR; production comment streams should gate at `p(judol) >= 0.85` or escalate flagged texts to `TamengNusa-Qwen3-4B`.
3. **FLEURS Domain Shift in ASR:** While formatted WER on real human `FLEURS id_id` improves (`26.48% -> 24.93%`) and entity ITN jumps `+84.11 pp`, normalized WER on general `FLEURS` edges up `+1.45 pp` (`17.23% -> 18.68%`) due to financial/telephony domain adaptation.
4. **General NLI vs RAG Span Hallucination:** Generic `mDeBERTa-v3-base-mnli-xnli` remains stronger on pure sentence-pair `mteb/indonli` (`0.7966` vs `0.5319` F1), confirming span-level RAG auditing and NLI are complementary tasks.
5. **Multi-Step Statutory Severance & Reconciliation Calculations in 8B Specialists:** While `NusaHukum-8B` achieves `96.67%` on `uu_pdp_siber` and `97.78%` fake-Pasal rejection, multi-step severance algebra (`ketenagakerjaan_pesangon`) stands at `26.67%`; similarly, `NusaFin-8B` reaches `100.00%` fraud/OJK abstention and `66.67%` live `sqlite3` SQL execution while `rekonsiliasi_qris_marketplace` sits at `41.67%`, and `NusaMed-8B` reaches `100.00%` emergency IGD recall with `61.67%` on `keamanan_obat_bpom`. Consequently, `NusaStack v2.2.0` pairs the LLMs with deterministic safety pre/post-guards and read-only SQLite execution inside `nusastack.specialists`.

---

## 6. Reproducibility & Quickstart

```bash
# 1. Zero-PyTorch Python SDK (v2.3.0) + Quickstart Wizard & Diagnostics + OpenAI/MCP Server
pip install nusastack==2.3.0
nusastack doctor
nusastack init --preset umkm --out-dir ./my-nusastack --non-interactive
nusastack serve --host 127.0.0.1 --port 8765

# 2. Prebuilt GHCR Container & Live Edge API
docker run -d -p 8765:8765 ghcr.io/ridloabelian/nusastack:2.3.0
curl -s https://nusastack-edge-api.ridloabelian.workers.dev/health

# 3. 1-Click Local Sovereign LLMs via Ollama (Standalone GGUFs)
ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusaedu-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusahukum-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusamed-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusafin-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusacode-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusaagri-qwen3-8b-gguf:Q4_K_M
ollama run hf.co/ridloabelian/nusadialek-qwen3-4b-gguf:Q4_K_M
```

---

## 7. Integrated 14-Model Ecosystem & Vertical Specialists

With **NusaStack `v2.3.0`**, all 14 Wave 1–5 models are verified, SHA-256 pinned in `nusastack.registry`, curated in the official Hugging Face Collection [`ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem`](https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032), and exposed over Python, CLI (`init`, `doctor`, `route`, `consult`, `serve`), REST (`OpenAI` 14 models + `/v1/specialists/route` + `/v1/specialists/consult` + `/v1/audio/speech` + `/v1/dialect/normalize`), live CPU inference Space (`ridloabelian/nusastack-live-api`), GHCR (`ghcr.io/ridloabelian/nusastack:2.3.0`), and `11` MCP tools:
- **Stage 0a (`NusaDoc v3.0`):** `Qwen3-VL-8B` LoRA + standalone multimodal `Q4_K_M` + `mmproj-f16` GGUF supporting all 12 Indonesian document genres (`3.01% -> 95.14%` exact record acc, `70.91% -> 99.52%` field acc, `92.82% -> 99.31%` line items on `n = 432`; verified live via `llama-mtmd-cli`).
- **Stage 2.5-Code (`NusaCode-8B v1.0`):** Indonesian GovTech & software engineering specialist (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF) covering CoreTax, BI-SNAP/QRIS EMVCo, SATUSEHAT FHIR, SQLite analytics, and UU-PDP security (`26.11% -> 48.89%` exec pass, `18.33% -> 58.33%` SQLite3 exec, `100.0%` ID purity, `0.00%` drift, `93.33%` safety on `n = 360`).
- **Stage 2.5-Agri (`NusaAgri-8B v1.0`):** Indonesian agriculture, aquaculture & maritime specialist (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF) covering PHT/IPM, fertilizer/irrigation math, bioflok/vaname, BMKG maritime safety, and post-harvest HPP (`52.78% -> 60.56%` exact acc, `11.67% -> 91.67%` IPM JSON, `55.00% -> 78.33%` safety refusal, `99.72%` ID purity, `0.00%` false abstention on `n = 360`).
- **Stage 0c (`NusaSpeak v1.0`):** Commercial-safe MIT Indonesian Neural TTS (`SpeechT5` + `HiFi-GAN` ONNX) with deterministic Rupiah/acronym/roman normalizer (`nusastack.speak`), cutting Whisper-small round-trip WER from `64.61% -> 33.73%` (`-30.88 pp`) and boosting domain entity recall `6.76×` (`n = 300`).
- **Stage 1.5-Dialek (`NusaDialek-4B v1.0`):** 8-variety Nusantara adapter (Jawa Ngoko/Krama Inggil, Sunda Loma/Lemes, Minang, Bali, Batak, Bugis, Banjar, Betawi) achieving `100.00%` code-switch JSON schema exactness, `0.9773` norm-ID F1, and `11.25% -> 70.00%` register accuracy (`n = 400`).
- **Stage 2.5-Edu (`NusaEdu-8B v1.0`):** Solver-verified (`sympy`) Indonesian UTBK-SNBT (`80.00%` PM, `88.33%` LPU), CPNS/PPPK (`88.33%`), Kurikulum Merdeka (`46.67%`), & OSN (`38.33%`) tutor (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF), lifting exact accuracy `+26.94 pp` (`42.78% -> 69.72%`) and Bahasa Indonesia purity `0.00% -> 99.44%` (`n = 360`).
- **Stage 2.5-Hukum (`NusaHukum-8B v1.0`):** Indonesian statutory reasoning (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF) covering UU PDP (`96.67%`), KUHP Nasional 2026 (`66.67%`), PP 35/2021 severance (`26.67%`), tax (`53.33%`), civil/consumer (`80.00%`), and anti-fake-Pasal abstention (`88.33%`, `97.78%` fake rejection, `99.72%` ID purity, `0.00%` drift, `n = 360`).
- **Stage 2.5-Med (`NusaMed-8B v1.0`):** Primary-care clinical triage (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF) delivering `100.00%` emergency `GAWAT_DARURAT_IGD` recall, `80.00%` BPJS FKTP pathways, `70.00%` pediatric/clinical dosing, `83.33%` Kemenkes education, `93.33%` safety abstention, and `100.00%` medical disclaimers (`29.17% -> 75.83%` overall exact, `n = 360`).
- **Stage 2.5-Fin (`NusaFin-8B v1.0`):** UMKM finance, accounting & SQL specialist (`Qwen3-8B` LoRA + standalone `Q4_K_M` GGUF) lifting exact accuracy `+49.17 pp` (`13.89% -> 63.06%`), live `sqlite3` Text-to-SQL execution (`0.00% -> 66.67%`), `100.00%` fraud/OJK abstention, and `100.00%` Indonesian reasoning purity (`n = 360`).
- **Vertical Router & Safety Guards (`nusastack.specialists`):** Deterministic zero-PyTorch classifier (`NusaVerticalRouter`) & `NusaSpecialistAdvisor` enforcing `GAWAT_DARURAT_IGD` emergency alerts, statutory article upper-bound validation, and `SELECT`-only `sqlite3` execution with `set_authorizer` sandboxing.

Future work targets hybrid BM25 + dense fusion inside `NusaRAGRetriever`, tool-augmented Python/SQLite verification loops during inference for `NusaHukum` and `NusaFin`, adaptive `SpeechT5` quantization below `0.3×` RTF, and WebGPU/WebNN browser acceleration across `nusastack-playground`.

---

## 8. Wave 6 Expansion (`NusaStack v2.4.0` — 15 Models, `NusaBench 1.0`, Web Studio & Ecosystem Integrations)

Building directly on the verified Wave 1–5 foundation (`v2.3.0`, 14 models), **NusaStack v2.4.0** (Starter Kit **`v1.3.0`**) expands the ecosystem to **15 verified models**, introducing **`NusaAgent-8B v2.0`**, **Wave 6 upgrades for `NusaCode-8B v2.0` & `NusaAgri-8B v2.0`**, consolidated clean-room benchmark suite **`NusaBench 1.0`**, Cloudflare Web Studio (`https://nusastack-studio.ridloabelian.workers.dev`), zero-dependency LangChain/LlamaIndex/MCP client integrations, and the cross-platform `nusastack bundle` installer generator:

- **Stage 2.5-Orchestrator (`NusaAgent-8B v2.0`, `ridloabelian/nusaagent-v2-qwen3-8b-gguf`):** 8B multi-step MCP & Indonesian tool-calling orchestrator paired alongside edge `NusaAgent-4B` (`nusaagent-4b` retained for low-VRAM edge execution). Evaluated on `ridloabelian/nusatool-v2-bench`: `WAVE6_PENDING_NUSAAGENT_V2_METRICS`.
- **Stage 2.5-Code (`NusaCode-8B v2.0`, `ridloabelian/nusacode-qwen3-8b-gguf`):** Wave 6 upgrade for GovTech CoreTax, QRIS EMVCo/BI-SNAP, SATUSEHAT FHIR, SQLite analytics & UU-PDP security patches: `WAVE6_PENDING_NUSACODE_V2_METRICS`.
- **Stage 2.5-Agri (`NusaAgri-8B v2.0`, `ridloabelian/nusaagri-qwen3-8b-gguf`):** Wave 6 upgrade fixing fertilizer/irrigation calculation and PHT bio-agent regressions while preserving Kementan/KKP safety: `WAVE6_PENDING_NUSAAGRI_V2_METRICS`.
- **Cloudflare Web Studio & Ecosystem Integrations:** Interactive Web Studio (`https://nusastack-studio.ridloabelian.workers.dev`), duck-typed LangChain (`integrations/langchain_nusastack.py`) & LlamaIndex (`integrations/llamaindex_nusastack.py`) packages, IDE MCP bundle (`integrations/mcp_clients_bundle.json`, [`AWESOME_MCP_LISTING.md`](./AWESOME_MCP_LISTING.md)), and `nusastack bundle --profile edge|umkm|govtech|agri|developer|full --os linux|macos|windows`.
