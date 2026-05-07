"""
Ingest Service — C1 Responsibility 1
=====================================
Receives the HTTP POST from the mobile app, validates payload structure,
creates a `validation_jobs/{jobId}` document with status ``"pending"``, and
returns HTTP 202 with the ``jobId``.

Contract v2 (Phase 1):
    - `ingest_task` is the single supported entrypoint for mobile motion validation.
    - Canonical payload field is `routeTimeline`.
    - Temporary compatibility is kept for legacy split arrays
        (`gpsStartArray` + `gpsStopArray`, and aliases `startArray` + `stopArray`).
    - Does ZERO math and ZERO business logic.

ValidationJob lifecycle:
    pending → validating → validated | rejected | error
"""

import json
import logging
from typing import Any, Dict, List, Optional, Tuple

import firebase_admin
from firebase_admin import firestore
from firebase_functions import https_fn

logger = logging.getLogger(__name__)

CONTRACT_VERSION = "v2"
ALLOWED_TASK_TYPES = {"motion", "vision"}
MAX_ROUTE_POINTS = 10000



# ---------------------------------------------------------------------------
# Firestore client (lazy singleton, safe for Cloud Functions cold-start)
# ---------------------------------------------------------------------------

_db = None


def _get_db():
    global _db
    if not firebase_admin._apps:
        firebase_admin.initialize_app()
    if _db is None:
        _db = firestore.client()
    return _db


# ---------------------------------------------------------------------------
# JSON response helper
# ---------------------------------------------------------------------------

def _json_response(payload: Dict[str, Any], status_code: int = 200) -> https_fn.Response:
    return https_fn.Response(
        response=json.dumps(payload),
        status=status_code,
        headers={"Content-Type": "application/json"},
    )


def _error_response(status_code: int, error_code: str, message: str) -> https_fn.Response:
    # `reason` is kept as a compatibility alias for existing clients.
    return _json_response(
        {
            "status": "error",
            "errorCode": error_code,
            "errorMessageSafe": message,
            "reason": message,
        },
        status_code=status_code,
    )


# ---------------------------------------------------------------------------
# Payload validators
# Raise ValueError with a user-readable message on any structural problem.
# These checks are intentionally lightweight — no math, no business rules.
# ---------------------------------------------------------------------------

def _require_string(data: Dict[str, Any], field: str) -> str:
    """Return the non-empty string value of *field* or raise ValueError."""
    value = data.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing or invalid field: '{field}' must be a non-empty string.")
    return value.strip()


def _require_bool(data: Dict[str, Any], field: str) -> bool:
    """Return the boolean value of *field* or raise ValueError."""
    value = data.get(field)
    if not isinstance(value, bool):
        raise ValueError(f"Missing or invalid field: '{field}' must be a boolean.")
    return value


def _require_non_negative_int(data: Dict[str, Any], field: str) -> int:
    """Return the non-negative integer value of *field* or raise ValueError."""
    value = data.get(field)
    if not isinstance(value, int) or isinstance(value, bool) or value < 0:
        raise ValueError(f"Missing or invalid field: '{field}' must be a non-negative integer.")
    return value


def _validate_gps_point(point: Any, array_name: str, index: int) -> Dict[str, Any]:
    """
    Check that a single GPS point has the minimum required structure.
    Does NOT perform any geographic range or inter-point distance checks —
    that is the background worker's job.
    """
    if not isinstance(point, dict):
        raise ValueError(
            f"'{array_name}[{index}]' must be an object with latitude, longitude, timestamp."
        )
    for required_key in ("latitude", "longitude", "timestamp"):
        if required_key not in point:
            raise ValueError(
                f"'{array_name}[{index}]' is missing required key: '{required_key}'."
            )
    try:
        latitude = float(point["latitude"])
        longitude = float(point["longitude"])
        timestamp = int(point["timestamp"])
    except (TypeError, ValueError):
        raise ValueError(
            f"'{array_name}[{index}]' has non-numeric latitude, longitude, or timestamp."
        )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "timestamp": timestamp,
    }


def _validate_gps_array(data: Dict[str, Any], field: str) -> List[Dict[str, Any]]:
    """
    Return the GPS array from *data[field]* after structural validation.
    Requires at least 1 point (empty array is meaningless for any pipeline).
    """
    array = data.get(field)
    if not isinstance(array, list):
        raise ValueError(f"'{field}' must be an array.")
    if len(array) == 0:
        raise ValueError(f"'{field}' must contain at least one GPS point.")
    normalized_points: List[Dict[str, Any]] = []
    for i, point in enumerate(array):
        normalized_points.append(_validate_gps_point(point, field, i))
    return normalized_points


def _read_field_with_aliases(data: Dict[str, Any], primary: str, aliases: List[str]) -> Any:
    if primary in data:
        return data.get(primary)

    for alias in aliases:
        if alias in data:
            return data.get(alias)

    return None


def _parse_route_payload(
    data: Dict[str, Any],
) -> Tuple[List[Dict[str, Any]], Optional[List[Dict[str, Any]]], Optional[List[Dict[str, Any]]], str]:
    route_timeline = data.get("routeTimeline")
    if route_timeline is not None:
        if not isinstance(route_timeline, list):
            raise ValueError("'routeTimeline' must be an array.")
        if len(route_timeline) > MAX_ROUTE_POINTS:
            raise ValueError(f"'routeTimeline' exceeds maximum allowed length of {MAX_ROUTE_POINTS} points.")
            
        parsed_route_timeline = _validate_gps_array({"routeTimeline": route_timeline}, "routeTimeline")
        if len(parsed_route_timeline) < 2:
            raise ValueError("'routeTimeline' must contain at least two GPS points.")

        parsed_route_timeline = sorted(parsed_route_timeline, key=lambda point: point["timestamp"])
        return parsed_route_timeline, None, None, "route_timeline"

    gps_start_raw = _read_field_with_aliases(data, "gpsStartArray", ["startArray"])
    gps_stop_raw = _read_field_with_aliases(data, "gpsStopArray", ["stopArray"])

    if gps_start_raw is None or gps_stop_raw is None:
        raise ValueError(
            "Missing route payload. Provide 'routeTimeline' or both 'gpsStartArray' and 'gpsStopArray'."
        )

    gps_start_array = _validate_gps_array({"gpsStartArray": gps_start_raw}, "gpsStartArray")
    gps_stop_array = _validate_gps_array({"gpsStopArray": gps_stop_raw}, "gpsStopArray")
    route_timeline = sorted([*gps_start_array, *gps_stop_array], key=lambda point: point["timestamp"])

    if len(route_timeline) < 2:
        raise ValueError(
            "At least two valid GPS points are required across 'gpsStartArray' and 'gpsStopArray'."
        )
    if len(route_timeline) > MAX_ROUTE_POINTS:
        raise ValueError(f"Combined route exceeds maximum allowed length of {MAX_ROUTE_POINTS} points.")

    return route_timeline, gps_start_array, gps_stop_array, "legacy_split_arrays"


def _parse_and_validate_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Parse and structurally validate the full ingest payload.

    Canonical shape (from the mobile client POST body):
    {
        "userId":        string   — Firebase Auth uid
        "companyId":     string   — B2B company identifier
        "taskId":        string   — which daily task
        "taskType":      string   — "motion" | "vision"  (routing hint)
        "routeTimeline": [ { latitude, longitude, timestamp }, ... ]
        "stepCount":     int  (≥ 0)
        "isMocked":      bool — whether device GPS was simulated
    }

    Temporary compatibility shape (deprecated):
      gpsStartArray + gpsStopArray (or startArray + stopArray)

    Returns a clean dict with all validated values ready for Firestore.
    Raises ValueError for any structural problem.
    """
    user_id    = _require_string(data, "userId")
    company_id = _require_string(data, "companyId")
    task_id    = _require_string(data, "taskId")
    task_type  = _require_string(data, "taskType")

    activity_type_raw = data.get("activityType")
    activity_type = None
    if activity_type_raw is not None:
        if not isinstance(activity_type_raw, str) or not activity_type_raw.strip():
            raise ValueError("Invalid activityType: must be a non-empty string.")
        activity_type = activity_type_raw.strip().lower()

    if task_type not in ALLOWED_TASK_TYPES:
        raise ValueError(
            f"Invalid taskType: '{task_type}'. Must be one of {sorted(ALLOWED_TASK_TYPES)}."
        )

    route_timeline, gps_start_array, gps_stop_array, payload_shape = _parse_route_payload(data)
    step_count      = _require_non_negative_int(data, "stepCount")
    distance_meters_raw = data.get("distanceMeters")
    distance_meters = None
    if distance_meters_raw is not None:
        if (
            not isinstance(distance_meters_raw, (int, float))
            or isinstance(distance_meters_raw, bool)
            or distance_meters_raw < 0
        ):
            raise ValueError("Invalid distanceMeters: must be a non-negative integer.")
        distance_meters = int(distance_meters_raw)
    is_mocked       = _require_bool(data, "isMocked")

    return {
        "user_id":        user_id,
        "company_id":     company_id,
        "task_id":        task_id,
        "task_type":      task_type,
        "activity_type":  activity_type,
        "route_timeline": route_timeline,
        "gps_start_array": gps_start_array,
        "gps_stop_array":  gps_stop_array,
        "payload_shape":   payload_shape,
        "step_count":     step_count,
        "distance_meters": distance_meters,
        "is_mocked":      is_mocked,
    }


# ---------------------------------------------------------------------------
# Firestore write
# ---------------------------------------------------------------------------

def _create_validation_job(parsed: Dict[str, Any]) -> str:
    """
    Write a new ValidationJob document to ``validation_jobs/{jobId}``
    with ``status: "pending"`` and all Group-A + Group-B fields.

    Group A — Identity (permanent):
        jobId, userId, companyId, taskId, taskType, createdAt

    Group B — Raw Input (ephemeral, deleted by the background worker):
        routeTimeline, stepCount, isMocked, payloadShape
        (legacy compatibility: gpsStartArray, gpsStopArray)

    Group C — Results: NOT written here. Written only by the background
    worker after processing.

    Returns job_id.
    """
    db = _get_db()

    # Firestore auto-generates the document ID — this becomes the jobId.
    job_ref = db.collection("validation_jobs").document()

    doc = {
        # ── Group A: Identity ────────────────────────────────────────────
        "jobId":     job_ref.id,
        "userId":    parsed["user_id"],
        "companyId": parsed["company_id"],
        "taskId":    parsed["task_id"],
        "taskType":  parsed["task_type"],
        "activityType": parsed.get("activity_type"),
        "contractVersion": CONTRACT_VERSION,
        "createdAt": firestore.SERVER_TIMESTAMP,

        # ── Status ───────────────────────────────────────────────────────
        "status": "pending",

        # ── Group B: Ephemeral Raw Input ─────────────────────────────────
        # These fields are in-transit only.  The background on_document_created
        # worker reads them, runs all math in RAM, then DELETEs them from this
        # document using Firestore DELETE sentinels in the same write that
        # sets the final status.  They are never read by the mobile app.
        "routeTimeline": parsed["route_timeline"],
        "payloadShape": parsed["payload_shape"],
        "stepCount":     parsed["step_count"],
        "distanceMeters": parsed["distance_meters"],
        "isMocked":      parsed["is_mocked"],
    }

    if parsed.get("distance_meters") is None:
        doc.pop("distanceMeters", None)

    if parsed.get("activity_type") is None:
        doc.pop("activityType", None)

    if parsed["gps_start_array"] is not None:
        doc["gpsStartArray"] = parsed["gps_start_array"]
    if parsed["gps_stop_array"] is not None:
        doc["gpsStopArray"] = parsed["gps_stop_array"]

    job_ref.set(doc)
    logger.info("ValidationJob created: jobId=%s userId=%s taskId=%s",
                job_ref.id, parsed["user_id"], parsed["task_id"])

    return job_ref.id


# ---------------------------------------------------------------------------
# Public entry point (called from main.py)
# ---------------------------------------------------------------------------

def ingest_task(req: https_fn.Request) -> https_fn.Response:
    """
    HTTP POST handler — C1 Ingest Service.

    Steps:
      1. Enforce POST method.
      2. Parse and structurally validate JSON body.
      3. Create ValidationJob document in Firestore (status: "pending").
      4. Return HTTP 202 Accepted with { jobId }.

    This function deliberately does no math and no business rule evaluation.
    Everything is offloaded to the background on_document_created worker.
    """

    # ── 1. Method guard ──────────────────────────────────────────────────────
    if req.method != "POST":
        return _error_response(405, "method_not_allowed", "Method not allowed. Use POST.")

    # ── 2. Parse JSON body ───────────────────────────────────────────────────
    try:
        body = req.get_json(silent=False)
    except Exception:
        return _error_response(400, "malformed_json", "Malformed JSON payload.")

    if not isinstance(body, dict):
        return _error_response(400, "invalid_payload", "JSON payload must be an object.")

    # ── 3. Structural validation ─────────────────────────────────────────────
    try:
        parsed = _parse_and_validate_payload(body)
    except ValueError as exc:
        return _error_response(422, "invalid_payload", str(exc))

    # ── 4. Create ValidationJob in Firestore ─────────────────────────────────
    try:
        job_id = _create_validation_job(parsed)
    except Exception:
        logger.exception("Failed to write ValidationJob to Firestore.")
        return _error_response(500, "internal_error", "Internal error while creating validation job.")

    # ── 5. Return 202 Accepted ───────────────────────────────────────────────
    # The client should now open an onSnapshot listener on
    # validation_jobs/{jobId} and wait for status to change from "pending".
    return _json_response(
        {
            "status": "accepted",
            "jobId": job_id,
            "contractVersion": CONTRACT_VERSION,
            "message": "Validation job queued. Listen to validation_jobs/{jobId} for real-time updates.",
        },
        status_code=202,
    )
