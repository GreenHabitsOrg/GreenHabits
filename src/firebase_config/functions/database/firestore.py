from typing import Any, Dict

import firebase_admin
from firebase_admin import firestore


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

