"""NusaStack Starter Kit — Indonesian UMKM Bot & Adoption Utilities."""

from __future__ import annotations

from .umkm_bot_server import (
    DEFAULT_UMKM_CORPUS,
    UMKMBotEngine,
    extract_incoming_message,
    format_umkm_reply,
    start_umkm_server,
)

__version__ = "0.9.0"

__all__ = [
    "__version__",
    "DEFAULT_UMKM_CORPUS",
    "UMKMBotEngine",
    "extract_incoming_message",
    "format_umkm_reply",
    "start_umkm_server",
]
