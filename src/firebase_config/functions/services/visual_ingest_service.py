"""
Visual Validation Ingest Service (Phase 2)
==========================================
HTTP ingest endpoint for visual validation jobs. Mirror of
``ingest_service.py`` for the walking pipeline.

Contract:
  - The mobile client uploads the image to Firebase Storage *first*, then
    POSTs the resulting Storage path to this endpoint.
  - This function performs structural validation and writes a ``pending``
    visual ValidationJob document.
  - Returns 202 Accepted with ``{ jobId }``. Zero business logic — no
    motor calls, no image reads.
  - The Firestore trigger ``on_visual_validation_job_created`` fires on
    document creation and does the heavy work (Storage download + motor).

ValidationJob lifecycle (visual):
  pending → validating → validated | rejected | error
"""

import json
import logging
from typing import Any, Dict

from firebase_functions import https_fn

from database.firestore import create_visual_validation_job

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# JSON response helper
# ---------------------------------------------------------------------------

def _json_response(payload: Dict[str, Any], status_code: int = 200) -> https_fn.Response:
    return https_fn.Response(
        response=json.dumps(payload),
        status=status_code,
        headers={"Content-Type": "application/json"},
    )


# ---------------------------------------------------------------------------
# Lightweight payload validators
# ---------------------------------------------------------------------------

def _require_string(data: Dict[str, Any], field: str) -> str:
    value = data.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(
            f"Missing or invalid field: '{field}' must be a non-empty string."
        )
    return value.strip()


# ---------------------------------------------------------------------------
# Public entry point (called from main.py)
# ---------------------------------------------------------------------------

def ingest_visual_task(req: https_fn.Request) -> https_fn.Response:
    """HTTP POST handler — Phase 2 visual ingest.

    Expected body:
        {
            "userId":          string,
            "taskId":          string,
            "imagePath":       string  — Firebase Storage path (already uploaded),
            "taskDescription": string
        }

    Steps:
        1. Enforce POST method.
        2. Parse and structurally validate the JSON body.
        3. Create a pending visual ValidationJob document.
        4. Return 202 Accepted with { jobId }.
    """

    # ── 1. Method guard ──────────────────────────────────────────────────────
    if req.method != "POST":
        return _json_response(
            {"status": "error", "reason": "Method not allowed. Use POST."},
            status_code=405,
        )

    # ── 2. Parse JSON body ───────────────────────────────────────────────────
    try:
        body = req.get_json(silent=False)
    except Exception:
        return _json_response(
            {"status": "error", "reason": "Malformed JSON payload."},
            status_code=400,
        )

    if not isinstance(body, dict):
        return _json_response(
            {"status": "error", "reason": "JSON payload must be an object."},
            status_code=400,
        )

    # ── 3. Structural validation ─────────────────────────────────────────────
    try:
        user_id          = _require_string(body, "userId")
        task_id          = _require_string(body, "taskId")
        image_path       = _require_string(body, "imagePath")
        task_description = _require_string(body, "taskDescription")
    except ValueError as exc:
        return _json_response(
            {"status": "error", "reason": str(exc)},
            status_code=422,
        )

    # ── 4. Create ValidationJob (type: "visual", status: "pending") ──────────
    try:
        job_id = create_visual_validation_job(
            user_id=user_id,
            task_id=task_id,
            image_path=image_path,
            task_description=task_description,
        )
    except Exception:
        logger.exception("Failed to create visual validation job in Firestore.")
        return _json_response(
            {"status": "error", "reason": "Internal error while creating validation job."},
            status_code=500,
        )

    # ── 5. Return 202 Accepted ───────────────────────────────────────────────
    # The client should now subscribe to validation_jobs/{jobId} via
    # onSnapshot and wait for status to leave "pending".
    return _json_response(
        {
            "status":  "accepted",
            "jobId":   job_id,
            "message": "Visual validation job queued. Listen to validation_jobs/{jobId} for the verdict.",
        },
        status_code=202,
    )
