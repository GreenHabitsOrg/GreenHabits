from firebase_functions import firestore_fn, https_fn

from services.orchestrator_service import (
    process_validation_job_document_created,
    validate_walking_task,
)


@https_fn.on_request()
def validate_walking_task_http(req: https_fn.Request) -> https_fn.Response:
    """HTTPS trigger for walking-trip validation orchestration."""
    return validate_walking_task(req)


@firestore_fn.on_document_created(document="validation_jobs/{jobId}")
def on_validation_job_created(event: firestore_fn.Event) -> None:
	"""Firestore trigger that processes ValidationJob documents durably."""
	process_validation_job_document_created(event)
