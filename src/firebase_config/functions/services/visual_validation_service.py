"""
Visual Validation Service — The Motor (Phase 1)
================================================
Receives a base64-encoded image and a natural-language task description,
asks Claude to judge whether the image satisfies the task, and returns a
structured verdict.

Contract:
  - One public function: ``validate_image(image_base64, task_description)``.
  - Returns ``dict`` with three keys: ``decision``, ``confidence``,
    ``reasoning``. ``reasoning`` is in Romanian.
  - Raises ``ValueError`` for invalid inputs.
  - Raises ``RuntimeError`` for any failure on the Claude side
    (network, auth, malformed response). The HTTP layer translates these
    into 502 responses.

Structured output is enforced by forcing Claude to call the
``record_verdict`` tool. We never accept free-form text. If no
``tool_use`` block is present in the response, that is a hard error.

Phase boundary:
  This service is deliberately synchronous and stateless. Phase 2 will
  call ``validate_image`` from a Firestore trigger; the function's
  signature will not change. Keep it that way.
"""

import logging
import os
from typing import Any, Dict, Optional

from anthropic import Anthropic

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

# Model alias resolves to the latest Haiku 4.5. Haiku handles "does this
# image satisfy this described task?" with high accuracy at a fraction of
# Sonnet's cost. Bump to Sonnet only if empirical accuracy testing shows
# Haiku missing edge cases that Sonnet catches.
_MODEL = "claude-haiku-4-5"

# Generous enough for a verdict + a few sentences of Romanian reasoning,
# tight enough to keep latency and cost bounded.
_MAX_TOKENS = 512

# Allowed image media types accepted by Anthropic's vision API.
_ALLOWED_MEDIA_TYPES = ("image/jpeg", "image/png", "image/gif", "image/webp")
_DEFAULT_MEDIA_TYPE = "image/jpeg"

_DECISION_VALUES = ("approved", "rejected", "uncertain")


# ---------------------------------------------------------------------------
# System prompt — short, declarative, in English even though output is
# Romanian. Mixing instruction and output languages adds noise. Each line
# below changes behaviour; nothing is decorative.
# ---------------------------------------------------------------------------

_SYSTEM_PROMPT = (
    "You validate whether a photo satisfies a described eco-friendly task.\n"
    "You always respond by calling the `record_verdict` tool.\n"
    "Set `decision` to:\n"
    "  - `approved` when the photo clearly shows the task being completed,\n"
    "  - `rejected` when the photo clearly does not show the task,\n"
    "  - `uncertain` when the photo is ambiguous, low-quality, or unrelated.\n"
    "Set `confidence` between 0.0 and 1.0 to reflect how sure you are of "
    "your decision.\n"
    "Write the `reasoning` field in Romanian. Reference what you actually "
    "see in the image. Be concise (1-3 sentences)."
)


# ---------------------------------------------------------------------------
# Tool schema — this is the structural contract Claude is forced to follow.
# Forcing structured output (rather than asking nicely) is the single most
# important reliability lever in any LLM integration.
# ---------------------------------------------------------------------------

_VERDICT_TOOL = {
    "name": "record_verdict",
    "description": (
        "Record the verdict of whether the submitted photo satisfies the "
        "described task."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "decision": {
                "type": "string",
                "enum": list(_DECISION_VALUES),
                "description": (
                    "Whether the image satisfies the task: approved, "
                    "rejected, or uncertain."
                ),
            },
            "confidence": {
                "type": "number",
                "minimum": 0.0,
                "maximum": 1.0,
                "description": "Self-reported confidence in the decision.",
            },
            "reasoning": {
                "type": "string",
                "description": (
                    "Short Romanian-language explanation referencing what "
                    "is visible in the image."
                ),
            },
        },
        "required": ["decision", "confidence", "reasoning"],
    },
}


# ---------------------------------------------------------------------------
# Anthropic client — lazy singleton. Cold-start friendly; same shape as the
# Firestore client in ingest_service.py.
# ---------------------------------------------------------------------------

_client: Optional[Anthropic] = None


def _get_client() -> Anthropic:
    global _client
    if _client is None:
        # The Anthropic SDK reads ANTHROPIC_API_KEY from the environment
        # automatically. The Cloud Function decorator declares the secret,
        # which Firebase exposes as an env var inside the function process.
        _client = Anthropic()
    return _client


# ---------------------------------------------------------------------------
# Verdict parsing
# ---------------------------------------------------------------------------

def _extract_tool_input(response: Any) -> Dict[str, Any]:
    """Pull the tool_use block out of Claude's response.

    We forced ``tool_choice`` to ``record_verdict``, so a well-formed
    response must contain exactly one ``tool_use`` block matching that
    name. Anything else is a hard failure.
    """
    content_blocks = getattr(response, "content", None) or []
    for block in content_blocks:
        if getattr(block, "type", None) == "tool_use" and getattr(block, "name", None) == "record_verdict":
            tool_input = getattr(block, "input", None)
            if isinstance(tool_input, dict):
                return tool_input
            raise RuntimeError("Claude tool_use block had non-dict input.")

    raise RuntimeError("Claude response did not include a record_verdict tool_use block.")


def _validate_verdict(verdict: Dict[str, Any]) -> Dict[str, Any]:
    """Tighten the verdict before returning it to the HTTP layer.

    Even with a forced schema, treat the model's output as untrusted input
    until we've confirmed every field is what we expect. Defence in depth.
    """
    decision = verdict.get("decision")
    if decision not in _DECISION_VALUES:
        raise RuntimeError(f"Verdict decision out of range: {decision!r}")

    confidence = verdict.get("confidence")
    if not isinstance(confidence, (int, float)) or isinstance(confidence, bool):
        raise RuntimeError("Verdict confidence missing or not numeric.")
    confidence = float(confidence)
    if confidence < 0.0 or confidence > 1.0:
        raise RuntimeError(f"Verdict confidence out of range: {confidence}")

    reasoning = verdict.get("reasoning")
    if not isinstance(reasoning, str) or not reasoning.strip():
        raise RuntimeError("Verdict reasoning missing or empty.")

    return {
        "decision": decision,
        "confidence": confidence,
        "reasoning": reasoning.strip(),
    }


# ---------------------------------------------------------------------------
# Input validation
# ---------------------------------------------------------------------------

def _normalize_media_type(media_type: Optional[str]) -> str:
    if not media_type:
        return _DEFAULT_MEDIA_TYPE
    media_type = media_type.strip().lower()
    if media_type not in _ALLOWED_MEDIA_TYPES:
        raise ValueError(
            f"Unsupported image media type: {media_type!r}. "
            f"Allowed: {sorted(_ALLOWED_MEDIA_TYPES)}."
        )
    return media_type


def _validate_inputs(image_base64: str, task_description: str) -> None:
    if not isinstance(image_base64, str) or not image_base64.strip():
        raise ValueError("image_base64 must be a non-empty string.")
    if not isinstance(task_description, str) or not task_description.strip():
        raise ValueError("task_description must be a non-empty string.")


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------

def validate_image(
    image_base64: str,
    task_description: str,
    media_type: Optional[str] = None,
) -> Dict[str, Any]:
    """Send an image and a task description to Claude; return a verdict.

    Args:
        image_base64: Base64-encoded image data (no data-URL prefix).
        task_description: Human-readable description of the task the user
            was asked to complete.
        media_type: Optional MIME type of the image. Defaults to image/jpeg.

    Returns:
        ``{"decision": str, "confidence": float, "reasoning": str}``.

    Raises:
        ValueError: For invalid inputs (caller maps to HTTP 400).
        RuntimeError: For any failure on Claude's side or in parsing the
            response (caller maps to HTTP 502).
    """
    _validate_inputs(image_base64, task_description)
    resolved_media_type = _normalize_media_type(media_type)

    client = _get_client()

    user_content = [
        {
            "type": "text",
            "text": f"Task description: {task_description.strip()}",
        },
        {
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": resolved_media_type,
                "data": image_base64.strip(),
            },
        },
    ]

    try:
        response = client.messages.create(
            model=_MODEL,
            max_tokens=_MAX_TOKENS,
            system=_SYSTEM_PROMPT,
            tools=[_VERDICT_TOOL],
            # Force the model to call record_verdict. Without this, the
            # model is free to write prose; with it, the API guarantees a
            # tool_use block in the response.
            tool_choice={"type": "tool", "name": "record_verdict"},
            messages=[{"role": "user", "content": user_content}],
        )
    except Exception as exc:
        # Network errors, auth errors, rate limits — all bucketed.
        # Detail goes to logs, not to the caller.
        logger.exception("Claude API call failed.")
        raise RuntimeError("Claude API call failed.") from exc

    try:
        raw_verdict = _extract_tool_input(response)
        return _validate_verdict(raw_verdict)
    except Exception as exc:
        # Log enough to debug a malformed response, but never return raw
        # model output across the trust boundary.
        try:
            logger.error(
                "Failed to parse Claude verdict. stop_reason=%s content=%r",
                getattr(response, "stop_reason", None),
                getattr(response, "content", None),
            )
        except Exception:
            logger.exception("Additionally, failed while logging the bad response.")
        raise RuntimeError("Invalid model response.") from exc

def validate_image_with_config(
    image_base64: str,
    task_config: Dict[str, Any],
    media_type: Optional[str] = None,
) -> Dict[str, Any]:
    """Uses task-specific description and context from the config to build the prompt."""
    description = task_config.get("taskDescription", "")
    context = task_config.get("promptContext", "")

    # Enrich the task description with context if provided
    full_description = f"{description}\n\nAdditional Context: {context}" if context else description

    # Calls the existing Phase 1/2 validate_image motor
    return validate_image(
        image_base64=image_base64,
        task_description=full_description,
        media_type=media_type
    )

