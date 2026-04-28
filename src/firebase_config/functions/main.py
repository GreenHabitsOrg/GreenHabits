import json
import logging

from firebase_functions import firestore_fn, https_fn
from firebase_functions.options import MemoryOption
from firebase_functions.params import SecretParam

from services.ingest_service import ingest_task as _ingest_task
from services.orchestrator_service import (
    process_validation_job_document_created,
    validate_walking_task,
)
from services.visual_validation_service import validate_image as _validate_image

logger = logging.getLogger(__name__)


# Secret-backed parameter — bound to the function via the decorator.
# The Anthropic SDK reads ANTHROPIC_API_KEY from the process environment
# automatically, so we only need to declare the secret here.
ANTHROPIC_API_KEY = SecretParam("ANTHROPIC_API_KEY")


# ---------------------------------------------------------------------------
# C1 — Ingest Function
# POST payload → creates ValidationJob (status: "pending") → returns 202 + jobId
# The mobile app listens to the returned jobId via Firestore onSnapshot.
# ---------------------------------------------------------------------------
@https_fn.on_request()
def ingest_task(req: https_fn.Request) -> https_fn.Response:
    """HTTP ingest trigger: validates payload structure and creates a
    ValidationJob document in Firestore. Returns 202 Accepted with jobId."""
    return _ingest_task(req)


# ---------------------------------------------------------------------------
# Legacy — direct synchronous orchestrator (kept for backward compatibility)
# TODO: migrate callers to the new ingest_task + background worker pattern.
# ---------------------------------------------------------------------------
@https_fn.on_request()
def validate_walking_task_http(req: https_fn.Request) -> https_fn.Response:
    """HTTPS trigger for walking-trip validation orchestration."""
    return validate_walking_task(req)


@firestore_fn.on_document_created(document="validation_jobs/{jobId}")
def on_validation_job_created(event: firestore_fn.Event) -> None:
	"""Firestore trigger that processes ValidationJob documents durably."""
	process_validation_job_document_created(event)


# ---------------------------------------------------------------------------
# Visual Validation — Phase 1 Motor (synchronous)
# POST { imageBase64, taskDescription, mediaType? } → 200 with verdict.
# Phase 2 will migrate this onto the validation_jobs Firestore pipeline.
# ---------------------------------------------------------------------------
def _verdict_response(payload: dict, status_code: int = 200) -> https_fn.Response:
    return https_fn.Response(
        response=json.dumps(payload),
        status=status_code,
        headers={"Content-Type": "application/json"},
    )


@https_fn.on_request(
    secrets=[ANTHROPIC_API_KEY],
    timeout_sec=60,
    memory=MemoryOption.MB_512,
)
def validate_visual_task(req: https_fn.Request) -> https_fn.Response:
    """Synchronous Claude-vision verdict endpoint (Phase 1).

    Body: { imageBase64: string, taskDescription: string, mediaType?: string }
    """
    if req.method != "POST":
        return _verdict_response(
            {"status": "error", "reason": "Method not allowed. Use POST."},
            status_code=405,
        )

    try:
        body = req.get_json(silent=False)
    except Exception:
        return _verdict_response(
            {"status": "error", "reason": "Malformed JSON payload."},
            status_code=400,
        )

    if not isinstance(body, dict):
        return _verdict_response(
            {"status": "error", "reason": "JSON payload must be an object."},
            status_code=400,
        )

    image_base64 = body.get("imageBase64")
    task_description = body.get("taskDescription")
    media_type = body.get("mediaType")

    if not isinstance(image_base64, str) or not image_base64.strip():
        return _verdict_response(
            {"status": "error", "reason": "Missing or invalid 'imageBase64'."},
            status_code=400,
        )
    if not isinstance(task_description, str) or not task_description.strip():
        return _verdict_response(
            {"status": "error", "reason": "Missing or invalid 'taskDescription'."},
            status_code=400,
        )

    try:
        verdict = _validate_image(
            image_base64=image_base64,
            task_description=task_description,
            media_type=media_type if isinstance(media_type, str) else None,
        )
    except ValueError as exc:
        return _verdict_response(
            {"status": "error", "reason": str(exc)},
            status_code=400,
        )
    except RuntimeError:
        # Underlying detail is logged inside the service. Stay generic here.
        return _verdict_response(
            {"status": "error", "reason": "Could not validate image. Please try again."},
            status_code=502,
        )
    except Exception:
        logger.exception("Unexpected failure in validate_visual_task.")
        return _verdict_response(
            {"status": "error", "reason": "Internal error during visual validation."},
            status_code=500,
        )

    return _verdict_response({"status": "ok", "verdict": verdict}, status_code=200)
