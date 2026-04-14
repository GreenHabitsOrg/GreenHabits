from firebase_functions import https_fn

from services.ingest_service import ingest_task as _ingest_task
from services.orchestrator_service import validate_walking_task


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
