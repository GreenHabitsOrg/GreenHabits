import math
from typing import Optional


EARTH_RADIUS_KM = 6371.0


def haversine_distance_km(
    start_latitude: float,
    start_longitude: float,
    stop_latitude: float,
    stop_longitude: float,
) -> float:
    """Compute great-circle distance between two coordinates in kilometers."""
    lat1 = math.radians(start_latitude)
    lon1 = math.radians(start_longitude)
    lat2 = math.radians(stop_latitude)
    lon2 = math.radians(stop_longitude)

    delta_lat = lat2 - lat1
    delta_lon = lon2 - lon1

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin(delta_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return EARTH_RADIUS_KM * c


def calculate_duration_hours(start_timestamp_ms: int, stop_timestamp_ms: int) -> float:
    """Compute duration between two timestamps in hours."""
    duration_ms = stop_timestamp_ms - start_timestamp_ms
    if duration_ms <= 0:
        raise ValueError("Invalid timestamps: stopLoc.timestamp must be greater than startLoc.timestamp.")
    return duration_ms / 3_600_000


def calculate_average_speed_kmh(distance_km: float, duration_hours: float) -> float:
    """Compute average speed in km/h."""
    if duration_hours <= 0:
        raise ValueError("Duration must be greater than zero.")
    return distance_km / duration_hours


def calculate_steps_per_km(step_count: int, distance_km: float) -> Optional[float]:
    """Compute steps per kilometer, returning None when distance is zero."""
    if distance_km <= 0:
        return None
    return step_count / distance_km
