import json
from typing import Any, Dict, List, Optional, Tuple

from firebase_functions import https_fn

from database.firestore import create_trip_log, upsert_user_impact
from utils.geo_math import (
    calculate_average_speed_kmh,
    calculate_duration_hours,
    calculate_steps_per_km,
    haversine_distance_km,
)


WALKING_MAX_SPEED_KMH = 12.0
MIN_STEPS_PER_KM = 600
MIN_DISTANCE_KM = 0.050
CO2_BASELINE_KG_PER_KM = 0.12
POINTS_PER_KG_CO2 = 10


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
    if not isinstance(array_data, list) or len(array_data) == 0:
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
        raise ValueError("At least two valid GPS points are required across startArray and stopArray.")
    return route_points


def _calculate_route_distance_km(route_points: List[Tuple[float, float, int]]) -> float:
    total_distance_km = 0.0

    for index in range(1, len(route_points)):
        prev_lat, prev_lon, _ = route_points[index - 1]
        curr_lat, curr_lon, _ = route_points[index]
        total_distance_km += haversine_distance_km(prev_lat, prev_lon, curr_lat, curr_lon)

    return total_distance_km


def _parse_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    user_id = _get_required_string(payload, "userId")
    company_id = _get_required_string(payload, "companyId")

    step_count = payload.get("stepCount")
    if not isinstance(step_count, int) or isinstance(step_count, bool) or step_count < 0:
        raise ValueError("Invalid stepCount: must be a non-negative integer.")

    is_mocked = payload.get("isMocked")
    if not isinstance(is_mocked, bool):
        raise ValueError("Invalid isMocked: must be a boolean.")

    start_points = _parse_location_array(payload.get("startArray"), "startArray")
    stop_points = _parse_location_array(payload.get("stopArray"), "stopArray")
    route_points = _build_route_points(start_points, stop_points)

    start_lat, start_lon, start_ts = route_points[0]
    stop_lat, stop_lon, stop_ts = route_points[-1]

    return {
        "user_id": user_id,
        "company_id": company_id,
        "start_lat": start_lat,
        "start_lon": start_lon,
        "start_ts": start_ts,
        "stop_lat": stop_lat,
        "stop_lon": stop_lon,
        "stop_ts": stop_ts,
        "start_array": start_points,
        "stop_array": stop_points,
        "route_points": route_points,
        "step_count": step_count,
        "is_mocked": is_mocked,
    }


def _walking_rejection_reason(
    total_distance_km: float,
    average_speed_kmh: float,
    steps_per_km: Optional[float],
    step_count: int,
) -> Optional[str]:
    if total_distance_km <= MIN_DISTANCE_KM:
        return "Trip too short. Minimum 50 meters is required for ESG reporting."

    if step_count <= 0:
        return "No steps detected. Please ensure pedometer tracking is enabled."

    if steps_per_km is None or steps_per_km <= MIN_STEPS_PER_KM:
        return "Step density too low for walking. Please verify tracking data."

    if average_speed_kmh >= WALKING_MAX_SPEED_KMH:
        return "Speed too high, please select biking/driving for this trip."

    return None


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

        total_distance_km = _calculate_route_distance_km(parsed["route_points"])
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
        co2_saved_kg = total_distance_km * CO2_BASELINE_KG_PER_KM
        points_earned = int(co2_saved_kg * POINTS_PER_KG_CO2)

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
                "startLoc": {
                    "latitude": parsed["start_lat"],
                    "longitude": parsed["start_lon"],
                    "timestamp": parsed["start_ts"],
                },
                "stopLoc": {
                    "latitude": parsed["stop_lat"],
                    "longitude": parsed["stop_lon"],
                    "timestamp": parsed["stop_ts"],
                },
                "startArrayCount": len(parsed["start_array"]),
                "stopArrayCount": len(parsed["stop_array"]),
                "stepCount": parsed["step_count"],
                "isMocked": parsed["is_mocked"],
                "distance_km": total_distance_km,
                "duration_hours": duration_hours,
                "average_speed_kmh": average_speed_kmh,
                "steps_per_km": steps_per_km,
                "co2_saved_kg": co2_saved_kg,
                "points_earned": points_earned,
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
