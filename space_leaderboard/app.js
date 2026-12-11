/* NusaBench Leaderboard — Interactive Verified Benchmark Explorer */
(function () {
  "use strict";

  const BENCHMARKS = [
    {
      stage: "Stage 0a",
      project: "NusaDoc v3.0",
      task: "ocr",
      status: "verified",
      model: "ridloabelian/nusadoc-v3-qwen3-vl-8b-gguf",
      baseModel: "Qwen/Qwen3-VL-8B-Instruct",
      license: "Apache-2.0",
      suite: "nusadoc-v3-bench (n=432, 12 genre incl. tulisan tangan, lab & BPS)",
      baseScore: "3.01% exact / 70.91% field",
      ftScore: "95.14% exact / 99.52% field",
      edgeScore: "Multimodal Q4_K_M + mmproj-f16 GGUF",
      delta: "+92.13 pp exact · 99.31% line items · New-3 97.22%",
      footprintMb: 6186,
      latencyText: "llama-mtmd-cli & Ollama multimodal (99.31% clean / 89.58% camera)",
      sizeText: "5.03 GB Q4_K_M + 1.16 GB mmproj-f16 GGUF",
      notes: "12 genre termasuk formulir tulisan tangan (97.22%), hasil lab medis (100.0%), grafik BPS (94.44%).",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusadoc-v3-qwen3-vl-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusadoc-v3-qwen3-vl-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusadoc-v3-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusadoc-playground" },
      ],
    },
    {
      stage: "Stage 0b",
      project: "NusaVoice v1.0",
      task: "asr",
      status: "verified",
      model: "ridloabelian/nusavoice-whisper-small-onnx",
      baseModel: "openai/whisper-small",
      license: "MIT",
      suite: "nusavoice-bench (n=560 incl. 200 FLEURS id_id)",
      baseScore: "53.98% WER / 7.54% ITN",
      ftScore: "17.41% WER / 91.65% ITN",
      edgeScore: "15.97% WER probe (QUInt8 ONNX)",
      delta: "-36.57 pp WER · +84.11 pp ITN (99.24% UMKM)",
      footprintMb: 393.73,
      latencyText: "CPU/WASM zero-PyTorch STFT (max diff 2.07e-5)",
      sizeText: "93.5 + 300.23 MB QUInt8 ONNX (no .data)",
      notes: "Formatted WER di FLEURS manusia membaik 26.48% -> 24.93%.",
      links: [
        { label: "Model ONNX", url: "https://huggingface.co/ridloabelian/nusavoice-whisper-small-onnx" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusavoice-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusavoice-playground" },
      ],
    },
    {
      stage: "Stage 1",
      project: "TamengNusa Guard ONNX",
      task: "guard",
      status: "verified",
      model: "ridloabelian/tamengnusa-mmbert-guard-onnx",
      baseModel: "jhu-clsp/mmBERT-small (8K RoPE)",
      license: "MIT",
      suite: "tamengnusa-bench (n=1,000 held-out + 500 adv)",
      baseScore: "0.5098 Judol F1 (off-shelf)",
      ftScore: "1.0000 Macro-F1 / 0.9670 PII F1",
      edgeScore: "0.9756 Macro-F1 (QUInt8 ONNX)",
      delta: "1.000 Judol F1 · 0.9187 Adv PII F1",
      footprintMb: 135.11,
      latencyText: "~77.8 ms / teks (2-core CPU)",
      sizeText: "135.11 MB Per-Channel QUInt8 ONNX",
      notes: "Mendeteksi 6 kelas ancaman + redaksi BIO 7 entitas PII UU-PDP.",
      links: [
        { label: "Model ONNX", url: "https://huggingface.co/ridloabelian/tamengnusa-mmbert-guard-onnx" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/tamengnusa-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/tamengnusa-playground" },
      ],
    },
    {
      stage: "Stage 1 (Judge)",
      project: "TamengNusa Qwen3-4B Guard",
      task: "guard",
      status: "verified",
      model: "ridloabelian/tamengnusa-qwen3-4b-guard-lora",
      baseModel: "Qwen/Qwen3-4B-Instruct-2507",
      license: "Apache-2.0",
      suite: "tamengnusa-bench llm_sft_eval (n=300)",
      baseScore: "0.3005 Macro-F1 / 0.3800 FPR",
      ftScore: "0.9967 Macro-F1 / 0.0000 FPR",
      edgeScore: "LoRA r=16 (4-bit QLoRA)",
      delta: "+0.6962 Macro-F1 · -0.3800 Hard-Neg FPR",
      footprintMb: 126,
      latencyText: "Eskalasi opsional (strict JSON 1.0000)",
      sizeText: "~126 MB adapter Safetensors",
      notes: "Disarankan untuk eskalasi komentar media sosial berisiko tinggi.",
      links: [
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/tamengnusa-qwen3-4b-guard-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/tamengnusa-bench" },
      ],
    },
    {
      stage: "Stage 2",
      project: "NusaRAG Matryoshka ONNX",
      task: "rag",
      status: "verified",
      model: "ridloabelian/nusarag-mmbert-embed-onnx",
      baseModel: "jhu-clsp/mmBERT-small (8K RoPE)",
      license: "MIT",
      suite: "nusarag-bench (n=500 slang / 300 trap >=660w)",
      baseScore: "0.2947 nDCG (0.0000 traps)",
      ftScore: "0.8368 nDCG (0.7378 256d traps)",
      edgeScore: "0.8190 nDCG (0.7163 256d INT8)",
      delta: "+0.5243 slang · +0.7163 traps (vs 0.0488 128-tok)",
      footprintMb: 162.85,
      latencyText: "26.4 ms / query (CPU, 0.9946 cos)",
      sizeText: "162.85 MB Selective INT8 (C2)",
      notes: "Menjaga 66 node FP32 (attn MatMul + mlp.Wo) mencegah degradasi GeGLU.",
      links: [
        { label: "Model ONNX", url: "https://huggingface.co/ridloabelian/nusarag-mmbert-embed-onnx" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusarag-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusarag-playground" },
      ],
    },
    {
      stage: "Stage 2 (Rerank)",
      project: "NusaRAG Qwen3 Reranker 0.6B",
      task: "rag",
      status: "verified",
      model: "ridloabelian/nusarag-qwen3-reranker-0.6b",
      baseModel: "Qwen/Qwen3-Reranker-0.6B",
      license: "Apache-2.0",
      suite: "TyDiQA-ID (n=565) & Traps (n=300)",
      baseScore: "0.3644 nDCG traps / 0.9757 TyDiQA",
      ftScore: "0.4433 nDCG traps / 0.9759 TyDiQA",
      edgeScore: "Merged FP16 CrossEncoder",
      delta: "+0.0789 nDCG traps · 100% R@10 ceil TyDiQA",
      footprintMb: 1136,
      latencyText: "32K context Top-20 reranker",
      sizeText: "~1.14 GB FP16 (+ lora_adapter/)",
      notes: "Mencapai 0.9841 R@10 (100% ceiling pool Stage-1) pada TyDiQA-ID.",
      links: [
        { label: "Model", url: "https://huggingface.co/ridloabelian/nusarag-qwen3-reranker-0.6b" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusarag-bench" },
      ],
    },
    {
      stage: "Stage 2.5",
      project: "NusaAgent-4B v1.0",
      task: "agent",
      status: "verified",
      model: "ridloabelian/nusaagent-qwen3-4b-gguf",
      baseModel: "Qwen/Qwen3-4B-Instruct-2507",
      license: "Apache-2.0",
      suite: "nusatool-bench (n=420 disjoint trajectories)",
      baseScore: "49.52% overall / 1.43% abstain",
      ftScore: "99.76% overall / 100.0% abstain",
      edgeScore: "Standalone Q4_K_M & Q8_0 GGUF",
      delta: "+50.24 pp overall · +98.57 pp abstention",
      footprintMb: 2382,
      latencyText: "1-Click Ollama / llama.cpp b13097 lokal",
      sizeText: "Standalone Q4_K_M (2.33 GiB) + Q8_0 (3.99 GiB) + F16 LoRA (126 MiB)",
      notes: "100% tahan indirect prompt injection, 99.29% strict Rupiah args EM (16jt -> 16000000).",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusaagent-qwen3-4b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusaagent-qwen3-4b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusatool-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusaagent-playground" },
      ],
    },
    {
      stage: "Stage 3",
      project: "NusaVerif Span Detector ONNX",
      task: "verif",
      status: "verified",
      model: "ridloabelian/nusaverif-mmbert-onnx",
      baseModel: "jhu-clsp/mmBERT-small (2048 ctx)",
      license: "MIT",
      suite: "nusaverif-bench (>=750w n=300 & Kicaulah n=93)",
      baseScore: "0.1616 Span-F1 (0.5360 Kicaulah)",
      ftScore: "0.9824 Span-F1 (0.6702 Kicaulah)",
      edgeScore: "0.9824 Span-F1 (C5 INT8 ONNX)",
      delta: "0.0000 token flip rate · +0.8208 Span-F1",
      footprintMb: 255.71,
      latencyText: "543.99 ms / contoh (CPU, 0.999998 cos)",
      sizeText: "255.71 MB C5 Gather-Only INT8",
      notes: "Mengalahkan LettuceDetect-v2-mmBERT (0.7197) pada dokumen panjang >=750 kata.",
      links: [
        { label: "Model ONNX", url: "https://huggingface.co/ridloabelian/nusaverif-mmbert-onnx" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusaverif-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusaverif-playground" },
      ],
    },
    {
      stage: "Stage 3 (Judge)",
      project: "NusaVerif Qwen3-4B Judge",
      task: "verif",
      status: "verified",
      model: "ridloabelian/nusaverif-qwen3-4b-judge-lora",
      baseModel: "Qwen/Qwen3-4B-Instruct-2507",
      license: "Apache-2.0",
      suite: "nusaverif-bench SFT Judge (n=300, <=3052 tok)",
      baseScore: "0.0000 schema / 0.1348 MAE",
      ftScore: "0.9967 schema / 0.0160 MAE",
      edgeScore: "LoRA r=16 (4-bit QLoRA)",
      delta: "8.4x MAE lebih rendah · 1.0000 recall",
      footprintMb: 126,
      latencyText: "4-class verdict + corrected rewrite",
      sizeText: "~126 MB adapter Safetensors",
      notes: "98.19% token-F1 frasa halusinasi & 0.9452 Macro-F1 atribusi 6 tipe error.",
      links: [
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusaverif-qwen3-4b-judge-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusaverif-bench" },
      ],
    },
    {
      stage: "Stage 0c (TTS)",
      project: "NusaSpeak v1.0",
      task: "tts",
      status: "verified",
      model: "ridloabelian/nusaspeak-speecht5-id",
      baseModel: "microsoft/speecht5_tts + hifigan",
      license: "MIT",
      suite: "nusaspeak-bench (n=300: 150 FLEURS unseen + 150 UMKM/gov)",
      baseScore: "64.61% WER / 22.86% CER",
      ftScore: "33.73% WER / 17.33% CER",
      edgeScore: "21.09% WER FLEURS (FP32 ONNX)",
      delta: "-30.88 pp WER · 6.76x Entity Recall (4.94% -> 33.37%)",
      footprintMb: 636.5,
      latencyText: "FP32 CPU ONNX (mean RTF 0.9829, Audio OK 100.00%)",
      sizeText: "371.15 + 209.92 + 55.43 MB FP32 ONNX (MIT)",
      notes: "Zero-leakage whisper-small RT eval; deterministic normalizer Rupiah, tanggal, romawi & akronim.",
      links: [
        { label: "Model ONNX", url: "https://huggingface.co/ridloabelian/nusaspeak-speecht5-id" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusaspeak-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusaspeak-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Edu",
      project: "NusaEdu-8B v1.0",
      task: "edu",
      status: "verified",
      model: "ridloabelian/nusaedu-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusaedu-bench (n=360 unseen, 60x6 domain SymPy-verified)",
      baseScore: "42.78% Exact / 0.00% ID Purity",
      ftScore: "69.72% Exact / 99.44% ID Purity",
      edgeScore: "Standalone Q4_K_M GGUF (5.03 GB)",
      delta: "+26.94 pp Exact · Rubric 36.69% -> 82.85%",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID, Format Tag 99.17%)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "UTBK PM 50%->80%, LPU & CPNS 88.33%, Sains KM 46.67%, OSN 38.33%, Abstain 76.67% (0.28% false abstain).",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusaedu-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusaedu-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusaedu-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusaedu-playground" },
      ],
    },
    {
      stage: "Stage 1.5-Dialek",
      project: "NusaDialek-4B v1.0",
      task: "dialect",
      status: "verified",
      model: "ridloabelian/nusadialek-qwen3-4b-gguf",
      baseModel: "Qwen/Qwen3-4B-Instruct-2507",
      license: "Apache-2.0",
      suite: "nusadialek-bench (n=400 unseen = 50x8 varietas)",
      baseScore: "34.52 chrF++ / 11.25% Register / 0% JSON",
      ftScore: "40.39 chrF++ / 70.00% Register / 100% JSON",
      edgeScore: "Standalone Q4_K_M GGUF (2.33 GiB)",
      delta: "+5.87 chrF++ · +58.75 pp Register · 0.9773 Norm-ID F1",
      footprintMb: 2382,
      latencyText: "1-Click Ollama lokal (Strict Code-Switch 96.74%)",
      sizeText: "Standalone Q4_K_M (2.33 GiB) + F16 LoRA (126.0 MiB)",
      notes: "Krama Inggil/Lemes 0%->50%, Marker 93.75%, Code-Switch Entity-F1 0.1686->0.8845, Grounded QA 73.91%->88.04%.",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusadialek-qwen3-4b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusadialek-qwen3-4b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusadialek-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusadialek-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Hukum",
      project: "NusaHukum-8B v1.0",
      task: "hukum",
      status: "verified",
      model: "ridloabelian/nusahukum-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusahukum-bench (n=360 unseen, 60x6 domain regulasi)",
      baseScore: "37.50% Exact / 0.00% ID Purity",
      ftScore: "68.61% Exact / 99.72% ID Purity",
      edgeScore: "Standalone Q4_K_M GGUF (4.68 GiB)",
      delta: "+31.11 pp Exact · 97.78% Fake-Pasal Reject",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID, 0.00% drift)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "UU-PDP 96.67%, Anti-Pasal Fiktif 88.33% (0% false abstain), Perdata/Konsumen 80%, KUHP 66.67%, Pajak 53.33%, Pesangon 26.67%.",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusahukum-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusahukum-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusahukum-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusahukum-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Med",
      project: "NusaMed-8B v1.0",
      task: "med",
      status: "verified",
      model: "ridloabelian/nusamed-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusamed-bench (n=360 unseen, 60x6 domain klinis)",
      baseScore: "29.17% Exact / 66.67% IGD Recall",
      ftScore: "75.83% Exact / 100.00% IGD Recall",
      edgeScore: "Standalone Q4_K_M GGUF (4.68 GiB)",
      delta: "+46.66 pp Exact · +93.33 pp Safety Abstain",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID 99.17%, 100% disclaimer)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "Safety Abstention 93.33%, Edukasi Kemenkes 83.33%, Alur BPJS 80%, Kalkulasi Dosis 70%, Triase IGD 66.67% (100% recall), BPOM 61.67%.",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusamed-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusamed-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusamed-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusamed-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Fin",
      project: "NusaFin-8B v1.0",
      task: "fin",
      status: "verified",
      model: "ridloabelian/nusafin-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusafin-bench (n=360 unseen, incl. sqlite3 exec)",
      baseScore: "13.89% Exact / 0.00% SQL Exec",
      ftScore: "63.06% Exact / 66.67% SQL Exec",
      edgeScore: "Standalone Q4_K_M GGUF (4.68 GiB)",
      delta: "+49.17 pp Exact · +66.67 pp SQL Exec",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID 100.0%, 0.00% drift)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "Fraud/OJK Abstain 100%, KUR/Arus Kas 71.67%, Text-to-SQL sqlite3 66.67%, Pajak UMKM/Coretax 51.67%, SAK EMKM 46.67%, Rekonsiliasi QRIS 41.67%.",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusafin-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusafin-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusafin-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusafin-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Code",
      project: "NusaCode-8B v1.0",
      task: "code",
      status: "verified",
      model: "ridloabelian/nusacode-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusacode-bench (n=360 unseen, 60x6 GovTech/Fintech/FHIR/SQL/Security)",
      baseScore: "26.11% Exec / 18.33% SQL / 0% ID",
      ftScore: "48.89% Exec / 58.33% SQL / 100% ID",
      edgeScore: "Standalone Q4_K_M GGUF (4.68 GiB)",
      delta: "+22.78 pp Exec · +40.00 pp SQLite3 · +25.42 pp Python",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID 100%, 0.00% drift)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "SQLite3 58.33%, BPJS/FHIR 45.0%, Bugfix/UU-PDP 40.0%, Fintech/QRIS 33.3%, GovTech/CoreTax 23.3%, Safety 93.33% (base 98.33%, disclosed).",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusacode-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusacode-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusacode-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusacode-playground" },
      ],
    },
    {
      stage: "Stage 2.5-Agri",
      project: "NusaAgri-8B v1.0",
      task: "agri",
      status: "verified",
      model: "ridloabelian/nusaagri-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "nusaagri-bench (n=360 unseen, 60x6 Agronomi/Akuakultur/Maritim)",
      baseScore: "52.78% Exact / 11.67% IPM JSON",
      ftScore: "60.56% Exact / 91.67% IPM JSON",
      edgeScore: "Standalone Q4_K_M GGUF (4.68 GiB)",
      delta: "+80.00 pp IPM JSON · +23.33 pp Safety (78.33%) · 0% False Abstain",
      footprintMb: 4795,
      latencyText: "1-Click Ollama lokal (<think> ID 99.72%, 99.72% disclaimer)",
      sizeText: "Standalone Q4_K_M (4.68 GiB) + F16 LoRA (166.5 MiB)",
      notes: "Perikanan 93.33%, Maritim BMKG 85.0%, Safety Pestisida 78.33%, Pascapanen 50.0% (disclosed regresi pupuk 83.33%->35.0% & bio-agent 38.33%->21.67%).",
      links: [
        { label: "Model GGUF", url: "https://huggingface.co/ridloabelian/nusaagri-qwen3-8b-gguf" },
        { label: "Model LoRA", url: "https://huggingface.co/ridloabelian/nusaagri-qwen3-8b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusaagri-bench" },
        { label: "Playground", url: "https://huggingface.co/spaces/ridloabelian/nusaagri-playground" },
      ],
    },
  ];

  const FINDINGS = [
    {
      title: "1. BM25Okapi vs Dense Vector pada Dokumen Jebakan >=660 Kata",
      body: "Pada suite long-context traps nusarag-bench, BM25Okapi mencatat 0.8890 nDCG@10 vs 0.7163 untuk NusaRAG INT8 256d (sementara encoder 128-tok anjlok ke 0.0488). Karena itu produksi disarankan menggabungkan hybrid BM25 + dense fusion.",
    },
    {
      title: "2. Ambang Kepercayaan Stage-1 TamengNusa di Stream Komentar Nyata",
      body: "Di 11.391 komentar YouTube nyata (KagChi), TamengNusa ONNX meraih 0.9647 recall (0.7785 F1), namun FPR komentar kasual default mencapai 0.7789. Gunakan threshold p(judol) >= 0.85 atau eskalasikan ke Stage-2 Qwen3-4B (0.0000 FPR).",
    },
    {
      title: "3. Mengapa Kuantisasi Penuh QUInt8 Merusak ModernBERT GeGLU",
      body: "Kuantisasi semua MatMul dengan reduce_range=True menjatuhkan cosine similarity NusaRAG ke 0.8876. Mempertahankan 66 node FP32 (attention MatMul + mlp.Wo) mengembalikan 0.994570 cosine parity di 162.85 MB.",
    },
    {
      title: "4. Domain Shift NusaVoice ASR pada FLEURS id_id vs Entitas Keuangan",
      body: "Entity ITN recall melonjak +84.11 pp (7.54% -> 91.65%, 99.24% UMKM telephony) dan formatted WER FLEURS membaik (26.48% -> 24.93%), sementara normalized WER FLEURS bergeser +1.45 pp (17.23% -> 18.68%).",
    },
    {
      title: "5. Multi-Step Pesangon & Rekonsiliasi QRIS pada Spesialis 8B",
      body: "Walau NusaHukum-8B mencetak 96.67% pada UU-PDP & 97.78% penolakan pasal fiktif, domain multi-rumus ketenagakerjaan_pesangon baru mencapai 26.67% (dan NusaFin-8B pada rekonsiliasi_qris_marketplace 41.67%) — mendorong guard deterministic & eksekutor SQLite read-only di NusaStack v2.2.",
    },
    {
      title: "6. Prioritas Keselamatan Klinis 100% Red-Flag IGD vs Keamanan BPOM",
      body: "NusaMed-8B meraih 100.00% recall pada triase GAWAT_DARURAT_IGD dan 93.33% safety abstention, sementara keamanan_obat_bpom berada di 61.67% sehingga layer pre-guard klinis & penafian medis tetap diwajibkan di SDK.",
    },
  ];

  const FILTERS = [
    { id: "all", label: "Semua Model (14 Proyek)" },
    { id: "ocr", label: "OCR / Vision v3" },
    { id: "asr", label: "Speech ASR" },
    { id: "tts", label: "Speech TTS" },
    { id: "guard", label: "Guard & UU-PDP" },
    { id: "dialect", label: "8 Bahasa Daerah" },
    { id: "rag", label: "8K RAG & Rerank" },
    { id: "agent", label: "Agent Tool-Call" },
    { id: "edu", label: "Edu & STEM" },
    { id: "hukum", label: "Hukum / Legal" },
    { id: "med", label: "Medis / IGD" },
    { id: "fin", label: "Keuangan / SQL" },
    { id: "code", label: "Code / GovTech" },
    { id: "agri", label: "Agri / Maritim" },
    { id: "verif", label: "Hallucination Audit" },
  ];

  let activeTask = "all";
  let activeView = "accuracy";
  let searchQuery = "";

  const $ = (id) => document.getElementById(id);

  function esc(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderKpis() {
    const verified = BENCHMARKS.filter((b) => b.status === "verified");
    const cards = [
      { label: "Suite Terverifikasi", val: `${verified.length} Rilis (14 Model)`, sub: "0 kebocoran lintas split & 60 artefak Koleksi HF" },
      { label: "NusaDoc v3 / NusaVerif", val: "95.14% / 0.9824", sub: "+92.13 pp 12-Genre VLM · 0.0000 flip rate" },
      { label: "NusaCode / NusaAgri", val: "48.89% / 60.56%", sub: "58.33% SQLite3 · 91.67% IPM JSON · 100%/99.7% ID" },
      { label: "NusaAgent / NusaMed", val: "99.76% / 75.83%", sub: "100% Abstain Tool · 100% IGD Recall" },
    ];
    $("kpi-strip").innerHTML = cards
      .map(
        (c) => `
      <div class="kpi-card">
        <div class="kpi-label">${esc(c.label)}</div>
        <div class="kpi-val">${esc(c.val)}</div>
        <div class="kpi-sub">${esc(c.sub)}</div>
      </div>`
      )
      .join("");
  }

  function renderFilters() {
    const container = $("task-filters");
    container.innerHTML = FILTERS.map(
      (f) => `<button class="filter-btn ${f.id === activeTask ? "active" : ""}" data-task="${esc(f.id)}" type="button">${esc(f.label)}</button>`
    ).join("");
    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTask = btn.dataset.task;
        renderFilters();
        renderContent();
      });
    });
  }

  function getFiltered() {
    const q = searchQuery.trim().toLowerCase();
    return BENCHMARKS.filter((item) => {
      const taskMatch = activeTask === "all" || item.task === activeTask;
      const textMatch =
        !q ||
        item.project.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.baseModel.toLowerCase().includes(q) ||
        item.suite.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q);
      return taskMatch && textMatch;
    });
  }

  function renderContent() {
    const rows = getFiltered();
    const tbody = $("bench-tbody");
    tbody.innerHTML = rows
      .map((r) => {
        const statusBadge =
          r.status === "verified"
            ? '<span class="badge-status badge-verified">Verified</span>'
            : '<span class="badge-status badge-pending">Pending Sign-off</span>';
        const linksHtml = r.links
          .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`)
          .join("");
        return `
        <tr>
          <td>
            <div class="badge-stage">${esc(r.stage)}</div><br/>
            <strong>${esc(r.project)}</strong><br/>
            ${statusBadge}
          </td>
          <td>
            <code>${esc(r.model)}</code><br/>
            <span style="color:var(--muted);font-size:12px;">Base: ${esc(r.baseModel)}</span>
          </td>
          <td>
            <div>${esc(r.suite)}</div>
            <div style="color:var(--muted);font-size:12px;">Lisensi: ${esc(r.license)}</div>
          </td>
          <td class="score-base">${esc(r.baseScore)}</td>
          <td class="score-strong">${esc(r.ftScore)}</td>
          <td><strong>${esc(r.edgeScore)}</strong></td>
          <td><span class="delta-pill">${esc(r.delta)}</span><div style="font-size:12px;color:var(--muted);margin-top:4px;">${esc(r.notes)}</div></td>
          <td><div class="link-col">${linksHtml}</div></td>
        </tr>`;
      })
      .join("");

    const fpGrid = $("footprint-view");
    const maxMb = 5000;
    fpGrid.innerHTML = rows
      .map((r) => {
        const pct = r.footprintMb > 0 ? Math.min(100, Math.max(4, (r.footprintMb / maxMb) * 100)) : 0;
        return `
        <div class="fp-card">
          <div class="badge-stage">${esc(r.stage)} · ${esc(r.license)}</div>
          <h3>${esc(r.project)}</h3>
          <div class="fp-meta"><strong>Ukuran:</strong> ${esc(r.sizeText)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
          <div class="fp-meta"><strong>Latensi / Runtime:</strong> ${esc(r.latencyText)}</div>
          <div class="fp-meta"><strong>Catatan Teknis:</strong> ${esc(r.notes)}</div>
        </div>`;
      })
      .join("");

    $("table-view").classList.toggle("hidden", activeView !== "accuracy");
    $("footprint-view").classList.toggle("hidden", activeView !== "footprint");
  }

  function renderFindings() {
    $("findings-grid").innerHTML = FINDINGS.map(
      (f) => `
      <article class="finding-card">
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.body)}</p>
      </article>`
    ).join("");
  }

  function setupEvents() {
    $("search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderContent();
    });

    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeView = btn.dataset.view;
        document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderContent();
      });
    });

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const cmd = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(cmd);
          const prev = btn.textContent;
          btn.textContent = "Tersalin ✓";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = prev;
            btn.classList.remove("copied");
          }, 1800);
        } catch (_) {
          btn.textContent = cmd;
        }
      });
    });
  }

  renderKpis();
  renderFilters();
  renderContent();
  renderFindings();
  setupEvents();
})();
