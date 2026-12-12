# NusaStack MCP Server — Awesome-MCP Listing & IDE Integration Metadata

Ready-to-submit registry metadata and client configuration snippets for `awesome-mcp-servers` / MCP directories (`punkpeye/awesome-mcp-servers`, `wong2/awesome-mcp-servers`, `modelcontextprotocol/servers` community list).

---

## Directory Entry (Markdown PR Snippet)

```markdown
- [ridloabelian/nusastack](https://github.com/ridloabelian/nusastack) 🐍 ☁️ — Sovereign Indonesian AI MCP Server (`v2.4.0`, zero-PyTorch Python stdlib + live Cloudflare Workers Edge MCP) exposing 11 local ONNX/LLM tools and 5 zero-latency Edge tools: TamengNusa UU-PDP No. 27/2022 PII redaction & cyber-threat guard (`judol`/`.apk`/illegal `pinjol`), NusaRAG 8K Matryoshka retrieval, NusaVerif token-level hallucination auditing, NusaVoice ASR, NusaSpeak TTS, NusaDialek 8-language normalizer, and 8-domain vertical routing & safety guards (Hukum, Medis IGD, Fin/SQLite, GovTech Code, Agri/Maritime, Edu, NusaAgent-4B & NusaAgent-8B v2.0).
```

---

## Metadata Summary

| Field | Value |
| :--- | :--- |
| **Server Name** | `nusastack` |
| **Version** | `2.4.0` (`MCP 2024-11-05` JSON-RPC 2.0) |
| **Category** | Security & Compliance, RAG & Search, Regional / Indonesian AI, Vertical Domain Guards |
| **License** | Apache-2.0 (`MIT` for ONNX ASR/TTS/Guard/RAG/Verif) |
| **Python Package** | `pip install nusastack==2.4.0` (`nusastack serve --host 127.0.0.1 --port 8765`) |
| **Docker GHCR** | `docker run -d -p 8765:8765 ghcr.io/ridloabelian/nusastack:2.4.0` |
| **Live Edge MCP** | `https://nusastack-edge-api.ridloabelian.workers.dev/mcp` |
| **Interactive Web Studio** | `https://nusastack-studio.ridloabelian.workers.dev` |
| **Official HF Collection** | `https://huggingface.co/collections/ridloabelian/nusastack-sovereign-indonesian-ai-ecosystem-6b1a3696a86cd3f073295032` |

---

## Exposed MCP Tools

### Local Full Python Server (`http://127.0.0.1:8765/mcp`, 11 Tools)
1. `nusastack_guard` — Threat detection (`judol`, APK phishing, illegal pinjol, UMKM fraud) & UU-PDP PII span redaction (`NIK`, `KK`, `NPWP`, `BPJS`, `PHONE_WA`, `FIN_ACCOUNT`, `ID_ADDRESS`).
2. `nusastack_retrieve` — 8K-context Matryoshka Indonesian RAG (`384/256/128/64d` via `NusaRAG-mmBERT`).
3. `nusastack_verify` — Token-level RAG hallucination span detection (`NusaVerif-mmBERT`, `<=2048` tokens).
4. `nusastack_pipeline` — End-to-end Guard -> Dialect -> Retrieve -> Verify cascade.
5. `nusastack_doc_extract` — 12-genre Indonesian OCR (`NusaDoc v3.0`, `Qwen3-VL-8B` LoRA/GGUF).
6. `nusastack_transcribe` — Indonesian ASR + ITN + TamengNusa Guard (`NusaVoice` Whisper Small ONNX).
7. `nusastack_agent_chat` — OpenAI-compatible guarded chat (`NusaAgent-4B` edge or `NusaAgent-8B v2.0` orchestrator).
8. `nusastack_speak` — Indonesian Rupiah/date/acronym normalizer + 16 kHz PCM WAV synthesis (`NusaSpeak`).
9. `nusastack_dialect_normalize` — 8 Nusantara regional languages & registers (`NusaDialek-4B`).
10. `nusastack_route_domain` — Zero-collision 8-domain vertical router (`general`, `edu`, `hukum`, `med`, `fin`, `code`, `agri`, `dialect`) + 4B/8B tiering.
11. `nusastack_specialist_consult` — Guarded vertical specialist execution (IGD red-flags, fake-Pasal check, read-only SQLite, GovTech CoreTax/QRIS/SATUSEHAT code safety, Kementan/KKP agri safety).

### Live Edge Cloudflare Worker (`https://nusastack-edge-api.ridloabelian.workers.dev/mcp`, 5 Tools)
- `nusastack_guard`, `nusastack_route_domain`, `nusastack_specialist_consult`, `nusastack_speak_normalize`, `nusastack_models_catalog` (`15` models).

---

## Client Setup Snippets (`integrations/mcp_clients_bundle.json`)

Generate client configs + one-click OS installers directly via:

```bash
nusastack bundle --profile developer --os all --out-dir ./nusastack-bundle
```

### Claude Desktop / Antigravity CLI (`mcp-remote`)

```json
{
  "mcpServers": {
    "nusastack-edge": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://nusastack-edge-api.ridloabelian.workers.dev/mcp"]
    },
    "nusastack-local": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://127.0.0.1:8765/mcp"]
    }
  }
}
```

### Cursor (`~/.cursor/mcp.json`) & VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "nusastack-edge": {
      "type": "http",
      "url": "https://nusastack-edge-api.ridloabelian.workers.dev/mcp"
    },
    "nusastack-local": {
      "type": "http",
      "url": "http://127.0.0.1:8765/mcp"
    }
  }
}
```
