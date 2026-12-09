/* NusaBench Leaderboard — Interactive Verified Benchmark Explorer */
(function () {
  "use strict";

  const BENCHMARKS = [
    {
      stage: "Stage 0a",
      project: "NusaDoc v2.0",
      task: "ocr",
      status: "verified",
      model: "ridloabelian/nusadoc-v2-qwen3-vl-4b-lora",
      baseModel: "Qwen/Qwen3-VL-4B-Instruct",
      license: "Apache-2.0",
      suite: "nusadoc-v2-bench (n=324, 9 genre + 3D kamera)",
      baseScore: "73.46% exact / 96.64% field",
      ftScore: "80.86% exact / 97.81% field",
      edgeScore: "LoRA r=32 (bf16)",
      delta: "+19.44 pp (3 genre baru) · +18.51 pp (3D kamera)",
      footprintMb: 233,
      latencyText: "GPU L4 LoRA (~22 GB VRAM)",
      sizeText: "~233 MB adapter (base 4B VLM)",
      notes: "Exact match slip gaji PPh21 100%, struk POS 97.22%, rekening koran 94.44%.",
      links: [
        { label: "Model", url: "https://huggingface.co/ridloabelian/nusadoc-v2-qwen3-vl-4b-lora" },
        { label: "Dataset", url: "https://huggingface.co/datasets/ridloabelian/nusadoc-v2-bench" },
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
      stage: "Stage 0c (Wave 3)",
      project: "NusaSpeak v1.0 (TTS + Normalizer)",
      task: "wave3",
      status: "pending",
      model: "ridloabelian/nusaspeak-speecht5-id",
      baseModel: "microsoft/speecht5_tts + hifigan",
      license: "MIT",
      suite: "NusaSpeak-Bench (n>=300, FLEURS id_id + entitas ID)",
      baseScore: "Menunggu verifikasi Phase 2",
      ftScore: "Menunggu sign-off @verifier-speech-dialek",
      edgeScore: "ONNX/CPU + Speaker Presets",
      delta: "Wave 3 Track 1",
      footprintMb: 0,
      latencyText: "Segera aktif di NusaStack v2.1.0",
      sizeText: "Akan dipin SHA-256 setelah sign-off",
      notes: "Normalisasi Rupiah, persentase, tanggal, angka romawi & akronim (QRIS/BPJS).",
      links: [
        { label: "HF Profile", url: "https://huggingface.co/ridloabelian" },
      ],
    },
    {
      stage: "Stage 2.5-Edu (Wave 3)",
      project: "NusaEdu-8B v1.0 (UTBK/CPNS/STEM)",
      task: "wave3",
      status: "pending",
      model: "ridloabelian/nusaedu-qwen3-8b-gguf",
      baseModel: "Qwen/Qwen3-8B",
      license: "Apache-2.0",
      suite: "NusaEdu-Bench (n=360, 6 domain solver-verified)",
      baseScore: "Menunggu verifikasi Phase 2",
      ftScore: "Menunggu sign-off @verifier-edu-adoption",
      edgeScore: "Standalone Q4_K_M GGUF + LoRA",
      delta: "Wave 3 Track 2",
      footprintMb: 0,
      latencyText: "Segera aktif di NusaStack v2.1.0",
      sizeText: "Akan dipin SHA-256 setelah sign-off",
      notes: "Penalaran <think> Bahasa Indonesia terverifikasi sympy untuk UTBK, CPNS & STEM.",
      links: [
        { label: "HF Profile", url: "https://huggingface.co/ridloabelian" },
      ],
    },
    {
      stage: "Stage 1.5-Dialek (Wave 3)",
      project: "NusaDialek-4B v1.0 (8 Bahasa Daerah)",
      task: "wave3",
      status: "pending",
      model: "ridloabelian/nusadialek-qwen3-4b-gguf",
      baseModel: "Qwen/Qwen3-4B-Instruct-2507",
      license: "Apache-2.0",
      suite: "NusaDialek-Bench (n=400, 8 varietas Nusantara)",
      baseScore: "Menunggu verifikasi Phase 2",
      ftScore: "Menunggu sign-off @verifier-speech-dialek",
      edgeScore: "Standalone Q4_K_M GGUF + LoRA",
      delta: "Wave 3 Track 3",
      footprintMb: 0,
      latencyText: "Segera aktif di NusaStack v2.1.0",
      sizeText: "Akan dipin SHA-256 setelah sign-off",
      notes: "Jawa Ngoko/Krama Inggil, Sunda Loma/Lemes, Minang, Bali, Batak, Bugis, Banjar, Betawi.",
      links: [
        { label: "HF Profile", url: "https://huggingface.co/ridloabelian" },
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
  ];

  const FILTERS = [
    { id: "all", label: "Semua Model" },
    { id: "ocr", label: "OCR / Vision" },
    { id: "asr", label: "Speech ASR" },
    { id: "guard", label: "Guard & UU-PDP" },
    { id: "rag", label: "8K RAG & Rerank" },
    { id: "agent", label: "Agent Tool-Call" },
    { id: "verif", label: "Hallucination Audit" },
    { id: "wave3", label: "Wave 3 (Pending)" },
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
      { label: "Suite Terverifikasi", val: `${verified.length} Rilis`, sub: "0 kebocoran lintas split & 0 PII nyata" },
      { label: "NusaAgent-4B Unseen", val: "99.76%", sub: "+50.24 pp vs Base · 100% Abstention" },
      { label: "NusaVerif C5 INT8", val: "0.9824 F1", sub: "0.0000 token flip rate vs FP16" },
      { label: "Edge CPU Bundle", val: "135–394 MB", sub: "Zero-PyTorch ONNX + Browser WASM" },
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
    const maxMb = 2600;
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
