"""
Visual Validation Orchestrator (Phase 2)
=========================================
Firestore trigger handler for visual validation jobs. Invoked from
``on_visual_validation_job_created`` in ``main.py``.

Responsibilities:
  1. Atomically claim the job (idempotency guard, same pattern as the
     walking orchestrator).
  2. Download the image bytes from Firebase Storage using the Admin SDK.
  3. Call ``validate_image`` (the motor — unchanged from Phase 1) with
     the base64-encoded image bytes.
  4. Write the verdict back to the job document and strip ``imagePath``
     in the same Firestore update via ``finalize_visual_verdict``.

Why the Admin SDK and not signed URLs:
  ``firebase_admin.storage.bucket().blob(path).download_as_bytes()`` reads
  the image with server-side credentials and bypasses Storage security
  rules entirely. Signed URLs add IAM complexity (service account key
  requirement) without buying anything here.

Why the motor receives base64:
  The motor's public signature is frozen by Phase 1. Re-encoding the bytes
  to base64 keeps that contract intact and means the only thing that
  changed between phases is *how the bytes get to the motor*, not what
  the motor receives.
"""

import base64
import logging

from firebase_admin import storage as admin_storage
from firebase_functions import firestore_fn

from database.firestore import claim_validation_job, finalize_visual_verdict, get_visual_task_type
from services.visual_validation_service import validate_image, validate_image_with_config

logger = logging.getLogger(__name__)


def process_visual_validation_job(event: firestore_fn.Event) -> None:
    """Entry point called by the Firestore on-create trigger."""

    if event.data is None:
        return

    job_id = (event.params or {}).get("jobId")
    if not isinstance(job_id, str) or not job_id.strip():
        logger.warning("Visual trigger fired with missing or invalid jobId.")
        return

    # ── 1. Claim the job atomically. ─────────────────────────────────────────
    # If somebody else already claimed it (or it's not pending), exit cleanly.
    claimed, job_data = claim_validation_job(job_id)
    if not claimed:
        logger.info(
            "Visual job %s already claimed or not pending — skipping.", job_id
        )
        return

    image_path       = job_data.get("imagePath", "")
    task_type_id     = job_data.get("taskTypeId")
    task_description = job_data.get("taskDescription", "")

    if not isinstance(image_path, str) or not image_path.strip():
        logger.error("Visual job %s missing imagePath — cannot process.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "invalid_input",
            "errorMessageSafe": "Missing image path on validation job.",
        })
        return

    if not task_type_id and (not isinstance(task_description, str) or not task_description.strip()):
        logger.error("Visual job %s missing taskTypeId and taskDescription — cannot process.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "invalid_input",
            "errorMessageSafe": "Missing task configuration on validation job.",
        })
        return

    # ── 2. Download image from Firebase Storage. ─────────────────────────────
    try:
        bucket = admin_storage.bucket()
        blob = bucket.blob(image_path)
        image_bytes = blob.download_as_bytes()
        image_base64 = base64.b64encode(image_bytes).decode("utf-8")
    except Exception:
        logger.exception(
            "Storage download failed for job=%s path=%s", job_id, image_path
        )
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "storage_error",
            "errorMessageSafe": "Could not load image for validation.",
        })
        return

    # ── 3. Call the motor (Phase 1/3 service). ───────────────────────────────
    try:
        if task_type_id:
            config = get_visual_task_type(task_type_id)
            if not config:
                logger.error("Task type %s not found or inactive.", task_type_id)
                finalize_visual_verdict(job_id, "error", {"errorCode": "config_missing", "errorMessageSafe": "Task configuration not found."})
                return
            verdict = validate_image_with_config(image_base64, config)
        else:
            # Legacy Phase 2 path
            verdict = validate_image(
                image_base64=image_base64,
                task_description=task_description,
            )
    except ValueError:
        logger.exception("Motor received invalid inputs for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "invalid_input",
            "errorMessageSafe": "Validation inputs were invalid.",
        })
        return
    except RuntimeError:
        logger.exception("Motor failed (Claude API/parsing) for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "motor_error",
            "errorMessageSafe": "Visual validation failed. Please try again.",
        })
        return
    except Exception:
        logger.exception("Unexpected error in motor for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "internal_error",
            "errorMessageSafe": "Internal error during visual validation.",
        })
        return

    # ── 4. Write verdict + final status. ─────────────────────────────────────
    # Map motor decision to job status:
    #   approved  → validated
    #   rejected  → rejected
    #   uncertain → rejected (verdict is preserved; the task layer can decide
    #                          to surface the uncertainty separately)
    decision = verdict.get("decision")
    job_status = "validated" if decision == "approved" else "rejected"

    finalize_visual_verdict(
        job_id=job_id,
        status=job_status,
        result_fields={"verdict": verdict},
    )
    logger.info(
        "Visual job %s finalized: status=%s decision=%s confidence=%.2f",
        job_id, job_status, decision, float(verdict.get("confidence", 0.0)),
    )
