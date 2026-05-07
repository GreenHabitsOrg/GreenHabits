import json
from typing import Any, Dict, List, Optional, Tuple

from firebase_functions import firestore_fn, https_fn

from database.firestore import (
	apply_validated_effects_once,
	claim_validation_job,
	create_trip_log,
	finalize_validation_job,
	upsert_user_impact,
)
from utils.geo_math import (
	calculate_average_speed_kmh,
	calculate_duration_hours,
	calculate_steps_per_km,
	haversine_distance_km,
)


DEFAULT_ACTIVITY_TYPE = "walking"
REJECTION_CODE_UNSUPPORTED_ACTIVITY = "unsupported_activity"

ACTIVITY_CONFIGS: Dict[str, Dict[str, Any]] = {
	"walking": {
		"enabled": True,
		"category": "walking",
		"thresholds": {
			"min_distance_km": 0.050,
			"min_steps_per_km": 600,
			"max_speed_kmh": 12.0,
		},
		"co2_baseline_kg_per_km": 0.12,
		"points_per_kg_co2": 10,
	},
	"bike": {
		"enabled": False,
		"category": "bike",
		"thresholds": {},
		"co2_baseline_kg_per_km": None,
		"points_per_kg_co2": None,
	},
	"scooter": {
		"enabled": False,
		"category": "scooter",
		"thresholds": {},
		"co2_baseline_kg_per_km": None,
		"points_per_kg_co2": None,
	},
}
VALIDATION_RESULT_VERSION = "v2"

STEPS_PER_METER = 1.5

REJECTION_CODE_DISTANCE_TOO_SHORT = "distance_too_short"
REJECTION_CODE_NO_STEPS_DETECTED = "no_steps_detected"
REJECTION_CODE_STEPS_PER_KM_TOO_LOW = "steps_per_km_too_low"
REJECTION_CODE_SPEED_TOO_HIGH = "speed_too_high"
REJECTION_CODE_MOCKED_GPS = "mocked_gps_detected"


def _calculate_distance_from_steps_km(step_count: int) -> float:
	"""Match mobile UI distance: 1 meter = 1.5 steps, floored to meters."""
	if step_count <= 0:
		return 0.0
	meters = int(step_count / STEPS_PER_METER)
	return meters / 1000


def _json_response(payload: Dict[str, Any], status_code: int = 200) -> https_fn.Response:
	return https_fn.Response(
		response=json.dumps(payload),
		status=status_code,
		headers={"Content-Type": "application/json"},
	)


def _get_required_string(data: Dict[str, Any], field_name: str) -> str:
	value = data.get(field_name)
	if not isinstance(value, str) or not value.strip():
		raise ValueError(f"Invalid or missing field: {field_name}.")
	return value.strip()


def _parse_location(location_data: Any, location_name: str) -> Tuple[float, float, int]:
	if not isinstance(location_data, dict):
		raise ValueError(f"{location_name} must be an object with latitude, longitude, timestamp.")

	try:
		latitude = float(location_data["latitude"])
		longitude = float(location_data["longitude"])
		timestamp = int(location_data["timestamp"])
	except (KeyError, TypeError, ValueError):
		raise ValueError(
			f"Invalid {location_name}: latitude/longitude/timestamp are required and must be numeric."
		) from None

	if not -90 <= latitude <= 90:
		raise ValueError(f"Invalid {location_name}.latitude range.")
	if not -180 <= longitude <= 180:
		raise ValueError(f"Invalid {location_name}.longitude range.")
	if timestamp <= 0:
		raise ValueError(f"Invalid {location_name}.timestamp value.")

	return latitude, longitude, timestamp


def _parse_location_array(array_data: Any, array_name: str) -> List[Tuple[float, float, int]]:
	if not isinstance(array_data, list) or not array_data:
		raise ValueError(f"{array_name} must be a non-empty array of location objects.")

	parsed_points: List[Tuple[float, float, int]] = []
	for index, point in enumerate(array_data):
		parsed_points.append(_parse_location(point, f"{array_name}[{index}]"))

	return parsed_points


def _build_route_points(
	start_points: List[Tuple[float, float, int]],
	stop_points: List[Tuple[float, float, int]],
) -> List[Tuple[float, float, int]]:
	route_points = sorted([*start_points, *stop_points], key=lambda point: point[2])
	if len(route_points) < 2:
		raise ValueError("At least two valid GPS points are required across gpsStartArray and gpsStopArray.")
	return route_points


def _calculate_route_distance_km(route_points: List[Tuple[float, float, int]]) -> float:
	total_distance_km = 0.0

	for index in range(1, len(route_points)):
		prev_lat, prev_lon, _ = route_points[index - 1]
		curr_lat, curr_lon, _ = route_points[index]
		total_distance_km += haversine_distance_km(prev_lat, prev_lon, curr_lat, curr_lon)

	return total_distance_km


def _parse_route_points_from_job(job_data: Dict[str, Any]) -> tuple[List[Tuple[float, float, int]], str]:
	route_timeline_raw = job_data.get("routeTimeline")
	if route_timeline_raw is not None:
		route_points = _parse_location_array(route_timeline_raw, "routeTimeline")
		route_points = sorted(route_points, key=lambda point: point[2])
		if len(route_points) < 2:
			raise ValueError("routeTimeline must include at least two valid points.")
		return route_points, "route_timeline"

	start_points = _parse_location_array(job_data.get("gpsStartArray"), "gpsStartArray")
	stop_points = _parse_location_array(job_data.get("gpsStopArray"), "gpsStopArray")
	return _build_route_points(start_points, stop_points), "legacy_split_arrays"


def _build_metrics(
	*,
	total_distance_km: Optional[float] = None,
	duration_hours: Optional[float] = None,
	average_speed_kmh: Optional[float] = None,
	steps_per_km: Optional[float] = None,
	step_count: Optional[int] = None,
	co2_saved_kg: Optional[float] = None,
	points_earned: Optional[int] = None,
) -> Dict[str, Any]:
	return {
		"distanceKm": round(total_distance_km, 6) if total_distance_km is not None else None,
		"durationHours": round(duration_hours, 6) if duration_hours is not None else None,
		"averageSpeedKmh": round(average_speed_kmh, 6) if average_speed_kmh is not None else None,
		"stepsPerKm": round(steps_per_km, 6) if steps_per_km is not None else None,
		"stepCount": step_count,
		"co2SavedKg": round(co2_saved_kg, 6) if co2_saved_kg is not None else None,
		"pointsEarned": points_earned,
	}


def _build_terminal_result(status: str, code: str, message: str, metrics: Dict[str, Any]) -> Dict[str, Any]:
	return {
		"version": VALIDATION_RESULT_VERSION,
		"status": status,
		"code": code,
		"message": message,
		"metrics": metrics,
	}


def _build_terminal_result_fields(
	*,
	status: str,
	code: str,
	message: str,
	metrics: Dict[str, Any],
	task_id: Optional[str],
	category: Optional[str] = None,
	extra_fields: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
	fields: Dict[str, Any] = {
		"taskId": task_id or None,
		"category": category,
		"result": _build_terminal_result(status=status, code=code, message=message, metrics=metrics),
		"resultCode": code,
		"resultMessage": message,
		"metrics": metrics,
		"distanceKm": metrics["distanceKm"],
		"durationHours": metrics["durationHours"],
		"averageSpeedKmh": metrics["averageSpeedKmh"],
		"stepsPerKm": metrics["stepsPerKm"],
		"co2SavedKg": metrics["co2SavedKg"],
		"pointsEarned": metrics["pointsEarned"],
	}

	if extra_fields:
		fields.update(extra_fields)

	return fields


def _get_walking_rejection(
	total_distance_km: float,
	average_speed_kmh: float,
	steps_per_km: Optional[float],
	step_count: int,
) -> Optional[Dict[str, str]]:
	walking_config = ACTIVITY_CONFIGS.get("walking")
	return _get_activity_rejection(
		activity_type="walking",
		activity_config=walking_config,
		total_distance_km=total_distance_km,
		average_speed_kmh=average_speed_kmh,
		steps_per_km=steps_per_km,
		step_count=step_count,
	)


def _normalize_activity_type(value: Any) -> str:
	if not isinstance(value, str):
		return DEFAULT_ACTIVITY_TYPE

	normalized = value.strip().lower()
	return normalized or DEFAULT_ACTIVITY_TYPE


def _get_activity_config(activity_type: str) -> Optional[Dict[str, Any]]:
	return ACTIVITY_CONFIGS.get(activity_type)


def _get_activity_rejection(
	*,
	activity_type: str,
	activity_config: Optional[Dict[str, Any]],
	total_distance_km: float,
	average_speed_kmh: float,
	steps_per_km: Optional[float],
	step_count: int,
) -> Optional[Dict[str, str]]:
	if not activity_config or not activity_config.get("enabled"):
		return {
			"code": REJECTION_CODE_UNSUPPORTED_ACTIVITY,
			"message": f"Activity type '{activity_type}' is not supported yet.",
		}

	thresholds = activity_config.get("thresholds") or {}
	min_distance_km = thresholds.get("min_distance_km")
	min_steps_per_km = thresholds.get("min_steps_per_km")
	max_speed_kmh = thresholds.get("max_speed_kmh")

	if min_distance_km is not None and total_distance_km <= min_distance_km:
		return {
			"code": REJECTION_CODE_DISTANCE_TOO_SHORT,
			"message": "Trip too short. Minimum 50 meters is required for ESG reporting.",
		}

	if min_steps_per_km is not None:
		if step_count <= 0:
			return {
				"code": REJECTION_CODE_NO_STEPS_DETECTED,
				"message": "No steps detected. Please ensure pedometer tracking is enabled.",
			}

		if steps_per_km is None or steps_per_km <= min_steps_per_km:
			return {
				"code": REJECTION_CODE_STEPS_PER_KM_TOO_LOW,
				"message": "Step density too low for walking. Please verify tracking data.",
			}

	if max_speed_kmh is not None and average_speed_kmh >= max_speed_kmh:
		return {
			"code": REJECTION_CODE_SPEED_TOO_HIGH,
			"message": "Speed too high, please select biking/driving for this trip.",
		}

	return None


def _parse_validation_job_payload(job_data: Dict[str, Any]) -> Dict[str, Any]:
	user_id = _get_required_string(job_data, "userId")
	company_id = _get_required_string(job_data, "companyId")

	task_id_raw = job_data.get("taskId")
	task_id = str(task_id_raw).strip() if task_id_raw is not None else ""

	activity_type = _normalize_activity_type(
		job_data.get("activityType")
		or job_data.get("mobilityMode")
		or job_data.get("activity")
	)

	step_count = job_data.get("stepCount")
	if not isinstance(step_count, int) or isinstance(step_count, bool) or step_count < 0:
		raise ValueError("Invalid stepCount: must be a non-negative integer.")

	distance_meters = job_data.get("distanceMeters")
	if distance_meters is None:
		distance_meters_value = None
	elif (
		not isinstance(distance_meters, (int, float))
		or isinstance(distance_meters, bool)
		or distance_meters < 0
	):
		raise ValueError("Invalid distanceMeters: must be a non-negative integer.")
	else:
		distance_meters_value = int(distance_meters)

	is_mocked = job_data.get("isMocked")
	if not isinstance(is_mocked, bool):
		raise ValueError("Invalid isMocked: must be a boolean.")

	route_points, payload_shape = _parse_route_points_from_job(job_data)

	start_lat, start_lon, start_ts = route_points[0]
	stop_lat, stop_lon, stop_ts = route_points[-1]

	return {
		"user_id": user_id,
		"company_id": company_id,
		"task_id": task_id,
		"activity_type": activity_type,
		"distance_meters": distance_meters_value,
		"start_lat": start_lat,
		"start_lon": start_lon,
		"start_ts": start_ts,
		"stop_lat": stop_lat,
		"stop_lon": stop_lon,
		"stop_ts": stop_ts,
		"payload_shape": payload_shape,
		"route_points": route_points,
		"step_count": step_count,
		"is_mocked": is_mocked,
	}


def process_validation_job_document_created(event: firestore_fn.Event[Any]) -> None:
	"""Background worker for newly created validation jobs."""
	if event.data is None:
		return

	job_id = (event.params or {}).get("jobId")
	if not isinstance(job_id, str) or not job_id.strip():
		return

	claimed, job_data = claim_validation_job(job_id)
	if not claimed:
		return

	try:
		parsed = _parse_validation_job_payload(job_data)
		task_id = parsed["task_id"] or None
		activity_type = parsed["activity_type"]
		activity_config = _get_activity_config(activity_type)
		category = activity_config["category"] if activity_config else activity_type

		if parsed["is_mocked"]:
			metrics = _build_metrics(step_count=parsed["step_count"])
			rejection_message = "Mocked GPS detected. Invalid for ESG reporting."
			finalize_validation_job(
				job_id=job_id,
				status="rejected",
				result_fields=_build_terminal_result_fields(
					status="rejected",
					code=REJECTION_CODE_MOCKED_GPS,
					message=rejection_message,
					metrics=metrics,
					task_id=task_id,
					category=category,
					extra_fields={
						"rejectionReasonCode": REJECTION_CODE_MOCKED_GPS,
						"rejectionReason": rejection_message,
					},
				),
			)
			return

		if not activity_config or not activity_config.get("enabled"):
			metrics = _build_metrics(step_count=parsed["step_count"])
			rejection = {
				"code": REJECTION_CODE_UNSUPPORTED_ACTIVITY,
				"message": f"Activity type '{activity_type}' is not supported yet.",
			}
			finalize_validation_job(
				job_id=job_id,
				status="rejected",
				result_fields=_build_terminal_result_fields(
					status="rejected",
					code=rejection["code"],
					message=rejection["message"],
					metrics=metrics,
					task_id=task_id,
					category=category,
					extra_fields={
						"rejectionReasonCode": rejection["code"],
						"rejectionReason": rejection["message"],
					},
				),
			)
			return

		steps_distance_km = _calculate_distance_from_steps_km(parsed["step_count"])
		ui_distance_km = (
			parsed["distance_meters"] / 1000
			if parsed.get("distance_meters") is not None
			else steps_distance_km
		)
		total_distance_km = ui_distance_km
		duration_hours = calculate_duration_hours(parsed["start_ts"], parsed["stop_ts"])
		average_speed_kmh = calculate_average_speed_kmh(total_distance_km, duration_hours)
		steps_per_km = calculate_steps_per_km(parsed["step_count"], total_distance_km)

		rejection = _get_activity_rejection(
			activity_type=activity_type,
			activity_config=activity_config,
			total_distance_km=total_distance_km,
			average_speed_kmh=average_speed_kmh,
			steps_per_km=steps_per_km,
			step_count=parsed["step_count"],
		)

		if rejection:
			metrics = _build_metrics(
				total_distance_km=total_distance_km,
				duration_hours=duration_hours,
				average_speed_kmh=average_speed_kmh,
				steps_per_km=steps_per_km,
				step_count=parsed["step_count"],
			)
			finalize_validation_job(
				job_id=job_id,
				status="rejected",
				result_fields=_build_terminal_result_fields(
					status="rejected",
					code=rejection["code"],
					message=rejection["message"],
					metrics=metrics,
					task_id=task_id,
					category=category,
					extra_fields={
						"rejectionReasonCode": rejection["code"],
						"rejectionReason": rejection["message"],
					},
				),
			)
			return

		co2_baseline_kg_per_km = activity_config.get("co2_baseline_kg_per_km")
		points_per_kg_co2 = activity_config.get("points_per_kg_co2")
		if co2_baseline_kg_per_km is None or points_per_kg_co2 is None:
			raise ValueError("Validation configuration missing reward rates for activity type.")

		co2_saved_kg = total_distance_km * float(co2_baseline_kg_per_km)
		points_earned = int(co2_saved_kg * float(points_per_kg_co2))
		metrics = _build_metrics(
			total_distance_km=total_distance_km,
			duration_hours=duration_hours,
			average_speed_kmh=average_speed_kmh,
			steps_per_km=steps_per_km,
			step_count=parsed["step_count"],
			co2_saved_kg=co2_saved_kg,
			points_earned=points_earned,
		)

		finalize_validation_job(
			job_id=job_id,
			status="validated",
			result_fields=_build_terminal_result_fields(
				status="validated",
				code="validated",
				message="Validation completed successfully.",
				metrics=metrics,
				task_id=task_id,
				category=category,
			),
		)

		apply_validated_effects_once(
			job_id=job_id,
			company_id=parsed["company_id"],
			user_id=parsed["user_id"],
			points_delta=points_earned,
			co2_delta_kg=co2_saved_kg,
			task_id=task_id,
			trip_payload={
				"user_id": parsed["user_id"],
				"company_id": parsed["company_id"],
				"category": category,
				"status": "validated",
				"distance_km": total_distance_km,
				"duration_hours": duration_hours,
				"average_speed_kmh": average_speed_kmh,
				"steps_per_km": steps_per_km,
				"co2_saved_kg": co2_saved_kg,
				"points_earned": points_earned,
				"isMocked": parsed["is_mocked"],
				"stepCount": parsed["step_count"],
			},
		)

	except ValueError as exc:
		error_message = str(exc)
		metrics = _build_metrics()
		finalize_validation_job(
			job_id=job_id,
			status="error",
			result_fields=_build_terminal_result_fields(
				status="error",
				code="invalid_payload",
				message=error_message,
				metrics=metrics,
				task_id=None,
				extra_fields={
					"errorCode": "invalid_payload",
					"errorMessageSafe": error_message,
				},
			),
		)
	except Exception:
		error_message = "Validation processing failed."
		metrics = _build_metrics()
		finalize_validation_job(
			job_id=job_id,
			status="error",
			result_fields=_build_terminal_result_fields(
				status="error",
				code="internal_error",
				message=error_message,
				metrics=metrics,
				task_id=None,
				extra_fields={
					"errorCode": "internal_error",
					"errorMessageSafe": error_message,
				},
			),
		)


def _parse_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
	user_id = _get_required_string(payload, "userId")
	company_id = _get_required_string(payload, "companyId")

	step_count = payload.get("stepCount")
	if not isinstance(step_count, int) or isinstance(step_count, bool) or step_count < 0:
		raise ValueError("Invalid stepCount: must be a non-negative integer.")

	distance_meters = payload.get("distanceMeters")
	if distance_meters is None:
		distance_meters_value = None
	elif (
		not isinstance(distance_meters, (int, float))
		or isinstance(distance_meters, bool)
		or distance_meters < 0
	):
		raise ValueError("Invalid distanceMeters: must be a non-negative integer.")
	else:
		distance_meters_value = int(distance_meters)

	is_mocked = payload.get("isMocked")
	if not isinstance(is_mocked, bool):
		raise ValueError("Invalid isMocked: must be a boolean.")

	start_lat, start_lon, start_ts = _parse_location(payload.get("startLoc"), "startLoc")
	stop_lat, stop_lon, stop_ts = _parse_location(payload.get("stopLoc"), "stopLoc")

	return {
		"user_id": user_id,
		"company_id": company_id,
		"start_lat": start_lat,
		"start_lon": start_lon,
		"start_ts": start_ts,
		"stop_lat": stop_lat,
		"stop_lon": stop_lon,
		"stop_ts": stop_ts,
		"step_count": step_count,
		"distance_meters": distance_meters_value,
		"is_mocked": is_mocked,
	}


def _walking_rejection_reason(
	total_distance_km: float,
	average_speed_kmh: float,
	steps_per_km: Optional[float],
	step_count: int,
) -> Optional[str]:
	rejection = _get_walking_rejection(
		total_distance_km=total_distance_km,
		average_speed_kmh=average_speed_kmh,
		steps_per_km=steps_per_km,
		step_count=step_count,
	)
	return rejection["message"] if rejection else None


def validate_walking_task(req: https_fn.Request) -> https_fn.Response:
	"""Orchestrate walking task validation, anti-cheat checks, and ESG persistence."""
	if req.method != "POST":
		return _json_response(
			{"status": "error", "reason": "Method not allowed. Use POST."},
			status_code=405,
		)

	try:
		payload = req.get_json(silent=False)
	except Exception:
		return _json_response(
			{"status": "error", "reason": "Malformed JSON payload."},
			status_code=400,
		)

	if not isinstance(payload, dict):
		return _json_response(
			{"status": "error", "reason": "JSON payload must be an object."},
			status_code=400,
		)

	try:
		parsed = _parse_payload(payload)

		if parsed["is_mocked"]:
			return _json_response(
				{
					"status": "rejected",
					"reason": "Mocked GPS detected. Invalid for ESG reporting.",
				}
			)

		steps_distance_km = _calculate_distance_from_steps_km(parsed["step_count"])
		ui_distance_km = (
			parsed["distance_meters"] / 1000
			if parsed.get("distance_meters") is not None
			else steps_distance_km
		)
		total_distance_km = ui_distance_km
		duration_hours = calculate_duration_hours(parsed["start_ts"], parsed["stop_ts"])
		average_speed_kmh = calculate_average_speed_kmh(total_distance_km, duration_hours)
		steps_per_km = calculate_steps_per_km(parsed["step_count"], total_distance_km)

		rejection_reason = _walking_rejection_reason(
			total_distance_km=total_distance_km,
			average_speed_kmh=average_speed_kmh,
			steps_per_km=steps_per_km,
			step_count=parsed["step_count"],
		)

		if rejection_reason:
			return _json_response(
				{
					"status": "rejected",
					"reason": rejection_reason,
					"distance": round(total_distance_km, 4),
					"average_speed_kmh": round(average_speed_kmh, 2),
					"steps_per_km": round(steps_per_km, 2) if steps_per_km is not None else None,
				}
			)

		category = "walking"
		walking_config = ACTIVITY_CONFIGS.get("walking")
		co2_baseline_kg_per_km = walking_config.get("co2_baseline_kg_per_km") if walking_config else None
		points_per_kg_co2 = walking_config.get("points_per_kg_co2") if walking_config else None
		if co2_baseline_kg_per_km is None or points_per_kg_co2 is None:
			raise ValueError("Validation configuration missing reward rates for walking.")

		co2_saved_kg = total_distance_km * float(co2_baseline_kg_per_km)
		points_earned = int(co2_saved_kg * float(points_per_kg_co2))

		user_totals = upsert_user_impact(
			company_id=parsed["company_id"],
			user_id=parsed["user_id"],
			points_delta=points_earned,
			co2_delta_kg=co2_saved_kg,
		)

		trip_log_id = create_trip_log(
			{
				"user_id": parsed["user_id"],
				"company_id": parsed["company_id"],
				"category": category,
				"status": "validated",
				"distance_km": total_distance_km,
				"duration_hours": duration_hours,
				"average_speed_kmh": average_speed_kmh,
				"steps_per_km": steps_per_km,
				"co2_saved_kg": co2_saved_kg,
				"points_earned": points_earned,
				"isMocked": parsed["is_mocked"],
				"stepCount": parsed["step_count"],
			}
		)

		return _json_response(
			{
				"status": "validated",
				"category": category,
				"distance": round(total_distance_km, 4),
				"co2_saved": round(co2_saved_kg, 6),
				"points": points_earned,
				"trip_log_id": trip_log_id,
				"user_totals": user_totals,
			}
		)

	except ValueError as exc:
		return _json_response(
			{"status": "error", "reason": str(exc)},
			status_code=400,
		)
	except Exception:
		return _json_response(
			{
				"status": "error",
				"reason": "Internal server error while validating trip.",
			},
			status_code=500,
		)

