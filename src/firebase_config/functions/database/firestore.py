import logging
from typing import Any, Dict, Optional

import firebase_admin
from firebase_admin import firestore

logger = logging.getLogger(__name__)


_db = None


TRIP_LOG_ALLOWED_FIELDS = {
	"user_id",
	"company_id",
	"category",
	"status",
	"distance_km",
	"duration_hours",
	"average_speed_kmh",
	"steps_per_km",
	"co2_saved_kg",
	"points_earned",
	"isMocked",
	"stepCount",
}

VALIDATION_JOB_EPHEMERAL_FIELDS = {
	"gpsStartArray",
	"gpsStopArray",
	"stepCount",
	"isMocked",
}

# Visual validation jobs only carry one ephemeral field: the Storage path.
# Stripped at finalization the same way GPS arrays are stripped from walking jobs.
VISUAL_JOB_EPHEMERAL_FIELDS = {"imagePath"}


def _ensure_firebase_initialized() -> None:
	if not firebase_admin._apps:
		firebase_admin.initialize_app()


def get_firestore_client():
	global _db
	_ensure_firebase_initialized()
	if _db is None:
		_db = firestore.client()
	return _db


def upsert_user_impact(
	company_id: str,
	user_id: str,
	points_delta: int,
	co2_delta_kg: float,
) -> Dict[str, Any]:
	"""Increment user impact totals and return current totals."""
	db = get_firestore_client()
	user_ref = db.collection("companies").document(company_id).collection("users").document(user_id)

	user_ref.set(
		{
			"company_id": company_id,
			"points": firestore.Increment(points_delta),
			"co2_saved_kg_total": firestore.Increment(co2_delta_kg),
			"updated_at": firestore.SERVER_TIMESTAMP,
		},
		merge=True,
	)

	user_snapshot = user_ref.get()
	user_data = user_snapshot.to_dict() or {}

	return {
		"points_total": int(user_data.get("points", 0)),
		"co2_saved_kg_total": float(user_data.get("co2_saved_kg_total", 0.0)),
	}


def create_trip_log(trip_payload: Dict[str, Any]) -> str:
	"""Create a privacy-safe trip validation log and return document id."""
	db = get_firestore_client()
	payload = {
		key: value
		for key, value in dict(trip_payload).items()
		if key in TRIP_LOG_ALLOWED_FIELDS
	}
	payload["created_at"] = firestore.SERVER_TIMESTAMP

	doc_ref = db.collection("trip_logs").document()
	doc_ref.set(payload)
	return doc_ref.id


def claim_validation_job(job_id: str) -> tuple[bool, Dict[str, Any]]:
	"""Atomically claim a pending validation job for processing."""
	db = get_firestore_client()
	job_ref = db.collection("validation_jobs").document(job_id)

def get_visual_task_type(task_type_id: str) -> Optional[Dict[str, Any]]:
	"""Fetch task type configuration from visual_task_types/{task_type_id}."""
	db = get_firestore_client()
	doc = db.collection("visual_task_types").document(task_type_id).get()
	if not doc.exists:
		return None
	data = doc.to_dict() or {}
	return data if data.get("active", True) else None


	@firestore.transactional
	def _claim(transaction):
		snapshot = job_ref.get(transaction=transaction)
		if not snapshot.exists:
			return False, {}

		job_data = snapshot.to_dict() or {}
		if job_data.get("status") != "pending":
			return False, job_data

		transaction.update(
			job_ref,
			{
				"status": "validating",
				"validatingAt": firestore.SERVER_TIMESTAMP,
			},
		)
		job_data["status"] = "validating"
		return True, job_data

	return _claim(db.transaction())


def finalize_validation_job(
	job_id: str,
	status: str,
	result_fields: Dict[str, Any],
	delete_ephemeral: bool = True,
) -> None:
	"""Finalize validation job with aggregated result fields and optional ephemeral cleanup."""
	db = get_firestore_client()
	job_ref = db.collection("validation_jobs").document(job_id)

	update_payload = dict(result_fields)
	update_payload["status"] = status
	update_payload["finalizedAt"] = firestore.SERVER_TIMESTAMP

	if delete_ephemeral:
		for field_name in VALIDATION_JOB_EPHEMERAL_FIELDS:
			update_payload[field_name] = firestore.DELETE_FIELD

	job_ref.update(update_payload)


def apply_validated_effects_once(
	job_id: str,
	company_id: str,
	user_id: str,
	points_delta: int,
	co2_delta_kg: float,
	trip_payload: Dict[str, Any],
) -> Dict[str, Any]:
	"""Apply user impact and permanent trip log exactly once for a validated job."""
	db = get_firestore_client()
	job_ref = db.collection("validation_jobs").document(job_id)
	user_ref = db.collection("companies").document(company_id).collection("users").document(user_id)
	trip_ref = db.collection("trip_logs").document(job_id)

	filtered_trip_payload = {
		key: value
		for key, value in dict(trip_payload).items()
		if key in TRIP_LOG_ALLOWED_FIELDS
	}
	filtered_trip_payload["created_at"] = firestore.SERVER_TIMESTAMP

	@firestore.transactional
	def _apply_once(transaction):
		job_snapshot = job_ref.get(transaction=transaction)
		if not job_snapshot.exists:
			return {"applied": False, "trip_log_id": None}

		job_data = job_snapshot.to_dict() or {}
		if job_data.get("status") != "validated":
			return {"applied": False, "trip_log_id": job_data.get("tripLogId")}

		if job_data.get("effectsApplied") is True:
			return {"applied": False, "trip_log_id": job_data.get("tripLogId")}

		transaction.set(
			user_ref,
			{
				"company_id": company_id,
				"points": firestore.Increment(points_delta),
				"co2_saved_kg_total": firestore.Increment(co2_delta_kg),
				"updated_at": firestore.SERVER_TIMESTAMP,
			},
			merge=True,
		)

		transaction.set(trip_ref, filtered_trip_payload, merge=True)

		transaction.update(
			job_ref,
			{
				"effectsApplied": True,
				"effectsAppliedAt": firestore.SERVER_TIMESTAMP,
				"tripLogId": trip_ref.id,
			},
		)

		return {"applied": True, "trip_log_id": trip_ref.id}

	apply_result = _apply_once(db.transaction())

	if not apply_result.get("trip_log_id"):
		return apply_result

	user_snapshot = user_ref.get()
	user_data = user_snapshot.to_dict() or {}
	apply_result["user_totals"] = {
		"points_total": int(user_data.get("points", 0)),
		"co2_saved_kg_total": float(user_data.get("co2_saved_kg_total", 0.0)),
	}

	return apply_result


# ---------------------------------------------------------------------------
# Visual Validation helpers (Phase 2 — Async Alignment)
# ---------------------------------------------------------------------------

def get_visual_task_type(task_type_id: str) -> Optional[Dict[str, Any]]:
	"""Fetch task type configuration from visual_task_types/{task_type_id}."""
	db = get_firestore_client()
	doc = db.collection("visual_task_types").document(task_type_id).get()
	if not doc.exists:
		return None
	data = doc.to_dict() or {}
	return data if data.get("active", True) else None


def create_visual_validation_job(
	user_id: str,
	task_id: str,
	image_path: str,
	task_description: str,
	task_type_id: Optional[str] = None,
) -> str:
	"""Write a pending visual validation job document. Returns the jobId.

	The image at ``image_path`` is expected to already be uploaded to
	Firebase Storage by the client. The Firestore trigger will download
	it and call the motor.
	"""
	db = get_firestore_client()
	job_ref = db.collection("validation_jobs").document()
	job_ref.set(
		{
			"jobId":           job_ref.id,
			"type":            "visual",
			"status":          "pending",
			"userId":          user_id,
			"taskId":          task_id,
			"imagePath":       image_path,
			"taskDescription": task_description,
			"taskTypeId":      task_type_id,
			"createdAt":       firestore.SERVER_TIMESTAMP,
		}
	)
	logger.info(
		"Visual validation job created: jobId=%s userId=%s taskId=%s taskTypeId=%s",
		job_ref.id, user_id, task_id, task_type_id,
	)
	return job_ref.id


def finalize_visual_verdict(
	job_id: str,
	status: str,
	result_fields: Dict[str, Any],
) -> None:
	"""Finalize a visual validation job and strip ephemeral fields.

	Writes the verdict, sets the final status, and deletes the imagePath
	from the document in the same update — mirroring how the walking
	pipeline finalizes jobs and removes raw GPS arrays.
	"""
	db = get_firestore_client()
	job_ref = db.collection("validation_jobs").document(job_id)

	update_payload = dict(result_fields)
	update_payload["status"] = status
	update_payload["finalizedAt"] = firestore.SERVER_TIMESTAMP
	for field_name in VISUAL_JOB_EPHEMERAL_FIELDS:
		update_payload[field_name] = firestore.DELETE_FIELD

	job_ref.update(update_payload)
