import json
import logging

from firebase_functions import firestore_fn, https_fn
from firebase_functions.options import MemoryOption
from firebase_functions.params import SecretParam
from firebase_functions import firestore_fn, https_fn, scheduler_fn

from services.ingest_service import ingest_task as _ingest_task
from services.visual_ingest_service import ingest_visual_task as _ingest_visual_task
from services.orchestrator_service import (
    process_validation_job_document_created,
)
from services.visual_orchestrator import process_visual_validation_job
from services.notification_service import (
    send_daily_task_reset_notifications,
    send_friend_request_accepted,
    send_friend_request_received,
    send_validation_status_notification,
    send_weekly_summary_notifications,
)
from database.firestore import get_firestore_client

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
    """Firestore trigger that processes ValidationJob documents durably."""
    process_validation_job_document_created(event)


@firestore_fn.on_document_updated(document="validation_jobs/{jobId}")
def on_validation_job_updated(event: firestore_fn.Event) -> None:
    if event.data is None:
        return

    before = event.data.before.to_dict() if event.data.before else {}
    after = event.data.after.to_dict() if event.data.after else {}

    if before.get("status") == after.get("status"):
        return

    status = after.get("status")
    if status not in {"validated", "rejected", "error"}:
        return

    user_id = after.get("userId")
    if not isinstance(user_id, str) or not user_id.strip():
        return

    task_id = after.get("taskId")
    message = after.get("resultMessage") or after.get("errorMessageSafe")

    send_validation_status_notification(user_id, status, task_id, message)


@firestore_fn.on_document_created(
    document="users/{userId}/friendRequestsReceived/{senderId}"
)
def on_friend_request_received(event: firestore_fn.Event) -> None:
    if event.data is None:
        return

    params = event.params or {}
    user_id = params.get("userId")
    sender_id = params.get("senderId")
    if not isinstance(user_id, str) or not isinstance(sender_id, str):
        return

    data = event.data.to_dict() or {}
    sender_name = data.get("senderUsername") or "Someone"

    send_friend_request_received(user_id, sender_id, sender_name)


@firestore_fn.on_document_deleted(
    document="users/{userId}/friendRequestsReceived/{senderId}"
)
def on_friend_request_accepted(event: firestore_fn.Event) -> None:
    params = event.params or {}
    recipient_id = params.get("userId")
    sender_id = params.get("senderId")

    if not isinstance(recipient_id, str) or not isinstance(sender_id, str):
        return

    db = get_firestore_client()
    friend_ref = (
        db.collection("users")
        .document(sender_id)
        .collection("friends")
        .document(recipient_id)
    )

    if not friend_ref.get().exists:
        return

    recipient_snap = db.collection("users").document(recipient_id).get()
    recipient_data = recipient_snap.to_dict() or {}
    recipient_name = recipient_data.get("displayName") or "A friend"

    send_friend_request_accepted(sender_id, recipient_id, recipient_name)


@scheduler_fn.on_schedule(schedule="every 15 minutes")
def schedule_daily_task_reset(event: scheduler_fn.ScheduledEvent) -> None:
    send_daily_task_reset_notifications()


@scheduler_fn.on_schedule(schedule="every 30 minutes")
def schedule_weekly_summary(event: scheduler_fn.ScheduledEvent) -> None:
    send_weekly_summary_notifications()
