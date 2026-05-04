import json
import logging

from firebase_functions import firestore_fn, https_fn
from firebase_functions.options import MemoryOption
from firebase_functions.params import SecretParam

from services.ingest_service import ingest_task as _ingest_task
from services.visual_ingest_service import ingest_visual_task as _ingest_visual_task
from services.orchestrator_service import (
    process_validation_job_document_created,
)
from services.visual_orchestrator import process_visual_validation_job

# Declared so Firebase injects the secret into the runtime env of any
# function listed below; the Anthropic SDK reads ANTHROPIC_API_KEY from env.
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
# Deprecated compatibility endpoint.
# Phase 1 policy: keep path alive temporarily, but route to ingest_task so
# there is a single backend entry flow for motion validation.
# ---------------------------------------------------------------------------
@https_fn.on_request()
def validate_walking_task_http(req: https_fn.Request) -> https_fn.Response:
    """Deprecated alias for ingest_task.

    Deprecated: do not call from mobile clients.
    Use ingest_task instead.
    """
    logger.warning(
        "DEPRECATED_ENDPOINT_USED endpoint=validate_walking_task_http replacement=ingest_task"
    )
    response = _ingest_task(req)
    response.headers["Warning"] = '299 - "validate_walking_task_http is deprecated; use ingest_task"'
    response.headers["X-Deprecated-Endpoint"] = "validate_walking_task_http"
    response.headers["X-Replacement-Endpoint"] = "ingest_task"
    return response


@https_fn.on_request()
def ingest_visual_task(req: https_fn.Request) -> https_fn.Response:
    """HTTP ingest trigger for visual validation jobs. Validates payload and
    creates a pending ValidationJob (type: "visual") in Firestore. Returns
    202 Accepted with jobId. The client should already have uploaded the
    image to Storage before calling this endpoint."""
    return _ingest_visual_task(req)


@firestore_fn.on_document_created(
	document="validation_jobs/{jobId}",
	secrets=[ANTHROPIC_API_KEY],
)
def on_validation_job_created(event: firestore_fn.Event) -> None:
	"""Firestore trigger that processes ValidationJob documents durably.

	Dispatches by the document's ``type`` field: visual jobs are routed to
	the visual orchestrator, everything else falls through to the motion
	(walking) orchestrator. Both orchestrators atomically claim the job, so
	only one path actually processes a given document."""
	job_type = ""
	if event.data is not None:
		try:
			job_type = (event.data.to_dict() or {}).get("type", "") or ""
		except Exception:
			job_type = ""

	if job_type == "visual":
		process_visual_validation_job(event)
	else:
		process_validation_job_document_created(event)
