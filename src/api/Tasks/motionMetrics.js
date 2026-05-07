const DEFAULT_STEPS_PER_METER = 1.5;

export function formatDistanceLabel(distanceKm) {
  const safeDistance = Number.isFinite(distanceKm) && distanceKm > 0 ? distanceKm : 0;

  if (safeDistance < 1) {
    const meters = Math.max(0, Math.round(safeDistance * 1000));
    return `${meters} m`;
  }

  return `${safeDistance.toFixed(2)} km`;
}

export function calculateDistanceFromStepsMeters(stepCount, stepsPerMeter = DEFAULT_STEPS_PER_METER) {
  const parsedSteps = Number(stepCount);
  const safeSteps = Number.isFinite(parsedSteps) && parsedSteps > 0 ? parsedSteps : 0;
  const safeStepsPerMeter = Number.isFinite(stepsPerMeter) && stepsPerMeter > 0
    ? stepsPerMeter
    : DEFAULT_STEPS_PER_METER;
  return Math.floor(safeSteps / safeStepsPerMeter);
}

export function calculateDistanceFromStepsKm(stepCount, stepsPerMeter = DEFAULT_STEPS_PER_METER) {
  const meters = calculateDistanceFromStepsMeters(stepCount, stepsPerMeter);
  return meters / 1000;
}

export function formatDuration(totalSeconds) {
  const safeSeconds = Number.isFinite(totalSeconds) && totalSeconds > 0
    ? Math.floor(totalSeconds)
    : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
