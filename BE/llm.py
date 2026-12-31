"""Single place where the backend talks to the AI model (Google Gemini, Interactions API).

Every AI feature (skill assessment, CV parsing/generation, job leads,
career roadmap, AI mentor chat) calls `complete()` below.

Configuration (BE/.env):
    GEMINI_API_KEY          your Gemini API key from https://aistudio.google.com/apikey (required)
    GEMINI_MODEL            optional, default gemini-3.5-flash-lite
    GEMINI_FALLBACK_MODEL   optional, used when the main model is busy (default gemini-3.1-flash-lite)

If the key is missing or every model fails, `complete()` raises, and each feature
falls back to the simple built-in output the original code already had.
"""

import os
from typing import Dict, List

import httpx
from dotenv import load_dotenv

load_dotenv()

API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
FALLBACK_MODEL = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.1-flash-lite")
TIMEOUT_SECONDS = 45  # per model; after this the fallback model is tried

# Errors that mean "busy / try another model" rather than "bad request".
_RETRYABLE_STATUS = {429, 500, 502, 503, 504}


def is_configured() -> bool:
    return bool(os.getenv("GEMINI_API_KEY"))


def _to_steps(messages: List[Dict[str, str]]) -> List[Dict]:
    """Convert chat messages ({role, content}) into Interactions API input steps."""
    steps = []
    for m in messages:
        role, text = m.get("role"), m.get("content")
        if not text or role not in ("user", "assistant"):
            continue
        step_type = "user_input" if role == "user" else "model_output"
        steps.append({"type": step_type, "content": [{"type": "text", "text": text}]})
    # The conversation must start with the user.
    while steps and steps[0]["type"] != "user_input":
        steps.pop(0)
    return steps


def _call(model: str, system: str, steps: List[Dict]) -> str:
    body = {"model": model, "store": False, "input": steps,
            "generation_config": {"thinking_level": "low"}}  # faster replies
    if system:
        body["system_instruction"] = system
    response = httpx.post(
        API_URL,
        headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"},
        json=body,
        timeout=TIMEOUT_SECONDS,
    )
    data = response.json() if response.content else {}
    if response.status_code != 200 or "error" in data:
        message = (data.get("error") or {}).get("message", response.text[:300])
        error = RuntimeError(f"Gemini {model} error {response.status_code}: {message}")
        error.status_code = response.status_code
        raise error

    text = "".join(
        part.get("text", "")
        for step in data.get("steps", [])
        if step.get("type") == "model_output"
        for part in step.get("content", [])
        if part.get("type") == "text"
    ).strip()
    if not text:
        raise RuntimeError(f"Gemini {model} returned no text (status={data.get('status')})")
    return text


def complete(messages: List[Dict[str, str]]) -> str:
    """Send chat messages ({role: system|user|assistant, content}) to Gemini and return the reply text."""
    if not is_configured():
        raise RuntimeError("GEMINI_API_KEY is not set in BE/.env")

    system = "\n\n".join(m["content"] for m in messages if m.get("role") == "system" and m.get("content"))
    steps = _to_steps(messages)

    try:
        return _call(MODEL, system, steps)
    except (httpx.TimeoutException, httpx.TransportError, RuntimeError) as exc:
        busy = isinstance(exc, (httpx.TimeoutException, httpx.TransportError)) or \
            getattr(exc, "status_code", None) in _RETRYABLE_STATUS or "high demand" in str(exc)
        if not busy or not FALLBACK_MODEL or FALLBACK_MODEL == MODEL:
            raise
        print(f"{exc} -> retrying with {FALLBACK_MODEL}")
        return _call(FALLBACK_MODEL, system, steps)
