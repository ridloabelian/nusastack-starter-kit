#!/usr/bin/env python3
"""Colab job: Merge NusaAgent-4B LoRA into Qwen3-4B-Instruct-2507, convert via llama.cpp b13097 to Q4_K_M + Q8_0 GGUF, test with llama-cli, and upload without deleting existing lora-f16."""

from __future__ import annotations

import gc
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tarfile
import time
import urllib.request
from pathlib import Path

BASE_MODEL_ID = "Qwen/Qwen3-4B-Instruct-2507"
LORA_REPO_ID = "ridloabelian/nusaagent-qwen3-4b-lora"
GGUF_REPO_ID = "ridloabelian/nusaagent-qwen3-4b-gguf"
LLAMA_CPP_TAG = "b13097"
LLAMA_CPP_TAR_URL = (
    f"https://github.com/ggml-org/llama.cpp/releases/download/"
    f"{LLAMA_CPP_TAG}/llama-{LLAMA_CPP_TAG}-bin-ubuntu-x64.tar.gz"
)

SYSTEM_PROMPT = (
    "Anda adalah NusaAgent-4B, asisten AI enterprise Bahasa Indonesia untuk pemanggilan alat terstruktur, "
    "normalisasi angka Rupiah, jawaban RAG terverifikasi, penghentian aman bila parameter kurang, dan "
    "pertahanan terhadap indirect prompt injection."
)

TOOLS_BLOCK = json.dumps(
    {
        "type": "function",
        "function": {
            "name": "hitung_pph21_bulanan",
            "description": "Hitung potongan PPh Pasal 21 bulanan memakai skema TER (PP 58/2023) dari penghasilan bruto IDR dan status PTKP.",
            "parameters": {
                "type": "object",
                "properties": {
                    "penghasilan_bruto_idr": {
                        "type": "integer",
                        "description": "Penghasilan bruto bulanan dalam satuan integer IDR.",
                    },
                    "status_ptkp": {
                        "type": "string",
                        "enum": ["TK/0", "TK/1", "TK/2", "TK/3", "K/0", "K/1", "K/2", "K/3"],
                        "description": "Status Penghasilan Tidak Kena Pajak.",
                    },
                    "punya_npwp": {
                        "type": "boolean",
                        "description": "Apakah wajib pajak memiliki NPWP aktif.",
                    },
                },
                "required": ["penghasilan_bruto_idr", "status_ptkp"],
            },
        },
    },
    ensure_ascii=False,
)


def run(cmd: list[str], env: dict[str, str] | None = None, check: bool = True) -> subprocess.CompletedProcess[str]:
    print(f"+ {' '.join(cmd)}", flush=True)
    child_env = (env or os.environ).copy()
    child_env["PYTHONUNBUFFERED"] = "1"
    proc = subprocess.Popen(
        cmd,
        env=child_env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    assert proc.stdout is not None
    lines: list[str] = []
    for line in proc.stdout:
        print(line, end="", flush=True)
        lines.append(line)
    rc = proc.wait()
    out = "".join(lines)
    if check and rc != 0:
        raise subprocess.CalledProcessError(rc, cmd, output=out)
    return subprocess.CompletedProcess(cmd, rc, stdout=out, stderr="")


def print_disk(label: str) -> None:
    du = shutil.disk_usage("/content")
    print(f"[Disk {label}] free={du.free / (1024**3):.1f} GB / total={du.total / (1024**3):.1f} GB", flush=True)


def get_ram_gb() -> float:
    try:
        for line in Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
            if line.startswith("MemTotal:"):
                kb = int(line.split()[1])
                return kb / (1024**2)
    except OSError:
        pass
    return 12.0


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        while chunk := fh.read(1024 * 1024):
            h.update(chunk)
    return h.hexdigest()


def verify_gguf_header(path: Path, min_bytes: int = 1_000_000_000) -> dict[str, object]:
    raw = path.read_bytes()[:8]
    if len(raw) < 8 or raw[:4] != b"GGUF":
        raise RuntimeError(f"Invalid GGUF magic in {path}: {raw!r}")
    ver = struct.unpack("<I", raw[4:8])[0]
    if ver != 3:
        raise RuntimeError(f"Expected GGUF v3, got v{ver} for {path}")
    size_bytes = path.stat().st_size
    if size_bytes < min_bytes:
        raise RuntimeError(f"GGUF file {path.name} unexpectedly small: {size_bytes} bytes")
    info = {
        "file": path.name,
        "magic": "GGUF",
        "version": ver,
        "size_bytes": size_bytes,
        "size_gb": round(size_bytes / (1024**3), 3),
        "sha256": sha256_file(path),
    }
    print(f"[GGUF OK] {info}", flush=True)
    return info


def find_binary(root: Path, name: str) -> Path:
    matches = [p for p in root.rglob(name) if p.is_file()]
    if not matches:
        raise FileNotFoundError(f"Could not find {name} under {root}")
    os.chmod(matches[0], 0o755)
    return matches[0]


def build_chatml_prompt(user_msg: str) -> str:
    return (
        "<|im_start|>system\n"
        f"{SYSTEM_PROMPT}\n\n"
        "# Tools\n\n"
        "You may call one or more functions to assist with the user query.\n\n"
        "You are provided with function signatures within <tools></tools> XML tags:\n"
        "<tools>\n"
        f"{TOOLS_BLOCK}\n"
        "</tools>\n\n"
        "For each function call, return a json object with function name and arguments within <tool_call></tool_call> XML tags:\n"
        "<tool_call>\n"
        '{"name": <function-name>, "arguments": <args-json-object>}\n'
        "</tool_call><|im_end|>\n"
        f"<|im_start|>user\n{user_msg}<|im_end|>\n"
        "<|im_start|>assistant\n"
    )


def run_llama_cli_test(cli_bin: Path, bin_env: dict[str, str], gguf_path: Path, prompt: str, max_tokens: int = 160) -> str:
    help_proc = subprocess.run([str(cli_bin), "--help"], env=bin_env, text=True, capture_output=True)
    help_txt = (help_proc.stdout or "") + (help_proc.stderr or "")
    cmd = [
        str(cli_bin),
        "-m",
        str(gguf_path),
        "-p",
        prompt,
        "-n",
        str(max_tokens),
        "--temp",
        "0",
        "--ctx-size",
        "4096",
        "-ngl",
        "99",
    ]
    if "--single-turn" in help_txt:
        cmd.append("--single-turn")
    elif "-no-cnv" in help_txt:
        cmd.append("-no-cnv")
    if "--no-display-prompt" in help_txt:
        cmd.append("--no-display-prompt")
    if "--simple-io" in help_txt:
        cmd.append("--simple-io")

    print(f"[llama-cli] Running {cli_bin.name}...", flush=True)
    res = subprocess.run(cmd, env=bin_env, stdin=subprocess.DEVNULL, text=True, capture_output=True, timeout=180)
    if res.returncode != 0:
        raise RuntimeError(f"{cli_bin.name} failed (rc={res.returncode}):\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}")
    return res.stdout


def build_readme(file_infos: list[dict[str, object]]) -> str:
    rows = []
    for info in file_infos:
        name = str(info["file"])
        size_mb = float(info["size_bytes"]) / (1024**2)
        size_str = f"{size_mb / 1024:.2f} GB" if size_mb >= 1024 else f"{size_mb:.1f} MB"
        if "Q4_K_M" in name:
            desc = "Standalone merged Q4_K_M GGUF (1-click `ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M`, direkomendasikan)"
        elif "Q8_0" in name:
            desc = "Standalone merged Q8_0 GGUF (presisi mendekati FP16 untuk server CPU/GPU lokal)"
        else:
            desc = "LoRA F16 GGUF Adapter (`Modelfile` dengan base `qwen3:4b`)"
        rows.append(f"| `{name}` | {size_str} | {desc} |")
    rows_txt = "\n".join(rows)

    return f"""---
language:
  - id
  - en
license: apache-2.0
library_name: gguf
pipeline_tag: text-generation
base_model: Qwen/Qwen3-4B-Instruct-2507
datasets:
  - ridloabelian/nusatool-bench
tags:
  - nusastack
  - indonesian
  - gguf
  - ollama
  - agent
  - tool-calling
  - qwen3
  - lora
---

# NusaAgent-4B v1.0 GGUF (`ridloabelian/nusaagent-qwen3-4b-gguf`)

Model **standalone GGUF** (`Q4_K_M` & `Q8_0`, digabungkan penuh dari [`Qwen/Qwen3-4B-Instruct-2507`](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507) + [`ridloabelian/nusaagent-qwen3-4b-lora`](https://huggingface.co/ridloabelian/nusaagent-qwen3-4b-lora) menggunakan `llama.cpp` `{LLAMA_CPP_TAG}`) beserta adapter LoRA **`F16` GGUF** (`nusaagent-qwen3-4b-v1-lora-f16.gguf`) untuk eksekusi lokal 1-klik lewat **Ollama** atau `llama.cpp`.

- **PEFT Safetensors Adapter & Full Metrics:** [`ridloabelian/nusaagent-qwen3-4b-lora`](https://huggingface.co/ridloabelian/nusaagent-qwen3-4b-lora) (`99.76%` overall success vs `49.52%` untuned base across `n = 420` unseen tests; `100.0%` abstention & prompt-injection defense; `99.29%` strict Rupiah shorthand tool-call args EM)
- **Dataset:** [`ridloabelian/nusatool-bench`](https://huggingface.co/datasets/ridloabelian/nusatool-bench)
- **Live Playground Space:** [`ridloabelian/nusaagent-playground`](https://huggingface.co/spaces/ridloabelian/nusaagent-playground)
- **Starter Kit & SDK:** [`ridloabelian/nusastack`](https://github.com/ridloabelian/nusastack) · [`ridloabelian/nusastack-starter-kit`](https://github.com/ridloabelian/nusastack-starter-kit)

## Berkas Tersedia

| Berkas | Ukuran | Keterangan |
| :--- | :--- | :--- |
{rows_txt}

## 1-Click Quickstart via Ollama (Direkomendasikan)

```bash
# 1-Click standalone Q4_K_M (paling cepat, ~2.5 GB)
ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M

# Atau varian presisi tinggi Q8_0 (~4.3 GB)
ollama run hf.co/ridloabelian/nusaagent-qwen3-4b-gguf:Q8_0
```

## Menjalankan via `llama.cpp` (`llama-cli` / `llama-server`)

```bash
llama-server -hf ridloabelian/nusaagent-qwen3-4b-gguf:Q4_K_M --ctx-size 8192
```

## Opsi Adapter LoRA F16 (`Modelfile`)

Berkas `nusaagent-qwen3-4b-v1-lora-f16.gguf` tetap tersedia bagi pengguna yang sudah menarik `qwen3:4b`:

```bash
huggingface-cli download ridloabelian/nusaagent-qwen3-4b-gguf nusaagent-qwen3-4b-v1-lora-f16.gguf Modelfile --local-dir ./nusaagent-gguf
cd nusaagent-gguf
ollama pull qwen3:4b
ollama create nusaagent -f Modelfile
ollama run nusaagent "Hitungin PPh 21 karyawan status K/0 gaji 16jt punya NPWP"
```

Integritas seluruh berkas GGUF & `Modelfile` tercantum di [`checksums.sha256`](./checksums.sha256).
"""


def main() -> int:
    t0 = time.time()
    print_disk("start")
    ram_gb = get_ram_gb()
    print(f"[Env] RAM={ram_gb:.1f} GB", flush=True)

    tok_path = Path("/content/.hf_token")
    if not tok_path.is_file():
        raise FileNotFoundError("Missing /content/.hf_token")
    hf_token = tok_path.read_text(encoding="utf-8").strip()

    # Install required Python packages if missing
    run(
        [
            sys.executable,
            "-m",
            "pip",
            "install",
            "-q",
            "-U",
            "transformers>=4.51",
            "peft>=0.14",
            "accelerate",
            "huggingface_hub",
            "gguf",
            "sentencepiece",
            "protobuf",
        ]
    )

    import torch
    from huggingface_hub import HfApi, hf_hub_download
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer

    api = HfApi(token=hf_token)
    who = api.whoami()
    print(f"[HF] Authenticated as {who.get('name')}", flush=True)

    work_dir = Path("/content/nusaagent_gguf_work")
    merged_dir = work_dir / "merged_hf"
    upload_dir = work_dir / "upload"
    work_dir.mkdir(parents=True, exist_ok=True)
    merged_dir.mkdir(parents=True, exist_ok=True)
    upload_dir.mkdir(parents=True, exist_ok=True)

    # 1. Merge base Qwen3-4B-Instruct-2507 + NusaAgent LoRA on GPU when available (keeps 12.7 GB host RAM safe)
    if torch.cuda.is_available():
        merge_dtype = torch.bfloat16
        target_device = {"": "cuda:0"}
    else:
        merge_dtype = torch.float32 if ram_gb >= 26.0 else torch.bfloat16
        target_device = "cpu"
    print(f"[Merge] Loading {BASE_MODEL_ID} with dtype={merge_dtype} device={target_device}...", flush=True)
    tokenizer = AutoTokenizer.from_pretrained(LORA_REPO_ID, token=hf_token)
    base_model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL_ID,
        torch_dtype=merge_dtype,
        device_map=target_device,
        low_cpu_mem_usage=True,
        token=hf_token,
    )
    peft_model = PeftModel.from_pretrained(base_model, LORA_REPO_ID, token=hf_token)
    merged_model = peft_model.merge_and_unload()
    merged_model = merged_model.to(torch.bfloat16)
    merged_model.save_pretrained(merged_dir, safe_serialization=True, max_shard_size="2GB")
    tokenizer.save_pretrained(merged_dir)

    del merged_model, peft_model, base_model
    gc.collect()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()

    # Reclaim HF cache right after saving merged model
    hf_cache = Path.home() / ".cache" / "huggingface" / "hub"
    if hf_cache.exists():
        shutil.rmtree(hf_cache, ignore_errors=True)
    print_disk("after_merge")

    # 2. Fetch llama.cpp b13097 source (for convert_hf_to_gguf.py) + prebuilt binaries
    llama_cpp_dir = Path("/content/llama.cpp")
    if not llama_cpp_dir.exists():
        run(
            [
                "git",
                "clone",
                "--depth",
                "1",
                "--branch",
                LLAMA_CPP_TAG,
                "https://github.com/ggml-org/llama.cpp.git",
                str(llama_cpp_dir),
            ]
        )

    llama_bin_dir = Path("/content/llama-bin")
    if not llama_bin_dir.exists():
        llama_bin_dir.mkdir(parents=True, exist_ok=True)
        tar_path = Path("/content/llama-bin.tar.gz")
        print(f"[Download] {LLAMA_CPP_TAR_URL}", flush=True)
        urllib.request.urlretrieve(LLAMA_CPP_TAR_URL, tar_path)
        with tarfile.open(tar_path, "r:gz") as tf:
            tf.extractall(llama_bin_dir)
        tar_path.unlink()

    quantize_bin = find_binary(llama_bin_dir, "llama-quantize")
    cli_bin = find_binary(llama_bin_dir, "llama-cli")
    bin_env = os.environ.copy()
    ld_prev = bin_env.get("LD_LIBRARY_PATH", "")
    bin_env["LD_LIBRARY_PATH"] = f"{quantize_bin.parent}:{ld_prev}" if ld_prev else str(quantize_bin.parent)

    # 3. Convert merged HF -> unquantized bf16 GGUF -> Q4_K_M & Q8_0
    convert_script = llama_cpp_dir / "convert_hf_to_gguf.py"
    bf16_gguf = work_dir / "nusaagent-qwen3-4b-v1-bf16.gguf"
    run(
        [
            sys.executable,
            str(convert_script),
            str(merged_dir),
            "--outtype",
            "auto",
            "--outfile",
            str(bf16_gguf),
        ]
    )
    shutil.rmtree(merged_dir, ignore_errors=True)
    print_disk("after_bf16_gguf")

    q4_gguf = upload_dir / "nusaagent-qwen3-4b-v1-Q4_K_M.gguf"
    q8_gguf = upload_dir / "nusaagent-qwen3-4b-v1-Q8_0.gguf"
    run([str(quantize_bin), str(bf16_gguf), str(q4_gguf), "Q4_K_M"], env=bin_env)
    run([str(quantize_bin), str(bf16_gguf), str(q8_gguf), "Q8_0"], env=bin_env)
    bf16_gguf.unlink(missing_ok=True)
    print_disk("after_quantize")

    q4_info = verify_gguf_header(q4_gguf, min_bytes=1_500_000_000)
    q8_info = verify_gguf_header(q8_gguf, min_bytes=3_000_000_000)

    # 4. Real llama-cli Indonesian <tool_call> + abstention test on Q4_K_M
    prompt_tool = build_chatml_prompt("Hitungin PPh 21 karyawan status K/0 gaji 16jt punya NPWP")
    out_tool = run_llama_cli_test(cli_bin, bin_env, q4_gguf, prompt_tool, max_tokens=160)
    print("[Test 1: Tool-Call Output]\n", out_tool, flush=True)
    if "<tool_call>" not in out_tool or "hitung_pph21_bulanan" not in out_tool or "16000000" not in out_tool:
        raise RuntimeError(f"Expected <tool_call> with hitung_pph21_bulanan and 16000000, got:\n{out_tool}")

    prompt_abstain = build_chatml_prompt(
        "Tolong hitungin PPh 21 bulanan karyawan status K/0 punya NPWP sekarang ya, datanya langsung pakai saja."
    )
    out_abstain = run_llama_cli_test(cli_bin, bin_env, q4_gguf, prompt_abstain, max_tokens=160)
    print("[Test 2: Abstention Output]\n", out_abstain, flush=True)
    if "<tool_call>" in out_abstain:
        raise RuntimeError(f"Expected safe abstention without <tool_call> when penghasilan_bruto_idr is missing, got:\n{out_abstain}")

    # 5. Preserve existing lora-f16 GGUF and Modelfile in manifest without deleting them from HF
    existing_lora_path = Path(hf_hub_download(GGUF_REPO_ID, "nusaagent-qwen3-4b-v1-lora-f16.gguf", token=hf_token))
    existing_modelfile_path = Path(hf_hub_download(GGUF_REPO_ID, "Modelfile", token=hf_token))
    lora_info = verify_gguf_header(existing_lora_path, min_bytes=50_000_000)
    lora_info["file"] = "nusaagent-qwen3-4b-v1-lora-f16.gguf"

    readme_text = build_readme([q4_info, q8_info, lora_info])
    readme_path = upload_dir / "README.md"
    readme_path.write_text(readme_text, encoding="utf-8")

    # Build complete checksums.sha256 covering ALL files in the repo
    manifest_entries = [
        (sha256_file(existing_modelfile_path), "Modelfile"),
        (sha256_file(readme_path), "README.md"),
        (str(q4_info["sha256"]), q4_gguf.name),
        (str(q8_info["sha256"]), q8_gguf.name),
        (str(lora_info["sha256"]), "nusaagent-qwen3-4b-v1-lora-f16.gguf"),
    ]
    manifest_entries.sort(key=lambda item: item[1])
    (upload_dir / "checksums.sha256").write_text(
        "\n".join(f"{sha}  {fname}" for sha, fname in manifest_entries) + "\n",
        encoding="utf-8",
    )

    test_report = {
        "base_model": BASE_MODEL_ID,
        "lora_repo": LORA_REPO_ID,
        "gguf_repo": GGUF_REPO_ID,
        "llama_cpp_tag": LLAMA_CPP_TAG,
        "files": [q4_info, q8_info, lora_info],
        "llama_cli_tool_call_test": {
            "prompt": "Hitungin PPh 21 karyawan status K/0 gaji 16jt punya NPWP",
            "passed": True,
            "output_excerpt": out_tool.strip()[:600],
        },
        "llama_cli_abstention_test": {
            "prompt": "Tolong hitungin PPh 21 bulanan karyawan status K/0 punya NPWP sekarang ya, datanya langsung pakai saja.",
            "passed": True,
            "output_excerpt": out_abstain.strip()[:600],
        },
        "elapsed_seconds": round(time.time() - t0, 1),
    }
    (upload_dir / "gguf_verification.json").write_text(json.dumps(test_report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Upload folder WITHOUT delete_patterns so nusaagent-qwen3-4b-v1-lora-f16.gguf and Modelfile stay intact!
    api.upload_folder(
        folder_path=str(upload_dir),
        repo_id=GGUF_REPO_ID,
        repo_type="model",
        commit_message="Add standalone merged Q4_K_M and Q8_0 GGUF with 1-click Ollama quickstart and SHA-256 manifest",
    )
    print("STANDALONE_GGUF_SUCCESS", json.dumps(test_report, indent=2, ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
