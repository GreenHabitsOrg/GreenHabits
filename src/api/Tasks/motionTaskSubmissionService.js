import { FIREBASE_PROJECT_ID, MOTION_VALIDATION_FUNCTION_URL } from '@env';

const ALLOWED_TASK_TYPES = new Set(['motion', 'vision']);
const MIN_ROUTE_POINTS = 2;

function createSubmitError(code, userMessage, metadata = {}) {
  const error = new Error(userMessage);
  error.name = 'MotionValidationSubmitError';
  error.code = code;
  error.userMessage = userMessage;
  Object.assign(error, metadata);
  return error;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidGpsPoint(point) {
  if (!point || typeof point !== 'object') {
    return false;
  }

  const latitude = Number(point.latitude);
  const longitude = Number(point.longitude);
  const timestamp = Number(point.timestamp);

  return Number.isFinite(latitude) && Number.isFinite(longitude) && Number.isFinite(timestamp);
}

function assertGpsArray(points, fieldName) {
  if (!Array.isArray(points) || points.length === 0) {
    throw createSubmitError(
      'invalid_payload',
      `Invalid ${fieldName}: must be a non-empty array.`,
      { fieldName }
    );
  }

  if (!points.every(isValidGpsPoint)) {
    throw createSubmitError(
      'invalid_payload',
      `Invalid ${fieldName}: each point must include numeric latitude, longitude and timestamp.`,
      { fieldName }
    );
  }
}

function sortRouteTimeline(points) {
  return [...points].sort((a, b) => Number(a.timestamp) - Number(b.timestamp));
}

function buildRouteTimelineFromPayload(payload) {
  if (Array.isArray(payload.routeTimeline) && payload.routeTimeline.length > 0) {
    return sortRouteTimeline(payload.routeTimeline);
  }

  const gpsStartArray = payload.gpsStartArray || payload.startArray;
  const gpsStopArray = payload.gpsStopArray || payload.stopArray;

  if (!Array.isArray(gpsStartArray) || !Array.isArray(gpsStopArray)) {
    return null;
  }

  return sortRouteTimeline([...gpsStartArray, ...gpsStopArray]);
}

export function getMotionValidationIngestUrl() {
  if (isNonEmptyString(MOTION_VALIDATION_FUNCTION_URL)) {
    return MOTION_VALIDATION_FUNCTION_URL.trim();
  }

  if (!isNonEmptyString(FIREBASE_PROJECT_ID)) {
    throw createSubmitError(
      'config_error',
      'Missing Firebase project configuration for motion validation endpoint.'
    );
  }

  return `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/ingest_task`;
}

export function normalizeMotionValidationPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw createSubmitError('invalid_payload', 'Payload is required for motion validation submit.');
  }

  const routeTimeline = buildRouteTimelineFromPayload(payload);
  const gpsStartArray = payload.gpsStartArray || payload.startArray || null;
  const gpsStopArray = payload.gpsStopArray || payload.stopArray || null;

  return {
    userId: payload.userId,
    companyId: payload.companyId,
    taskId: payload.taskId,
    taskType: payload.taskType || 'motion',
    routeTimeline,
    gpsStartArray,
    gpsStopArray,
    stepCount: payload.stepCount,
    isMocked: payload.isMocked,
  };
}

export function validateMotionValidationPayload(payload) {
  if (!isNonEmptyString(payload.userId)) {
    throw createSubmitError('invalid_payload', 'Invalid userId: must be a non-empty string.', {
      fieldName: 'userId',
    });
  }

  if (!isNonEmptyString(payload.companyId)) {
    throw createSubmitError('invalid_payload', 'Invalid companyId: must be a non-empty string.', {
      fieldName: 'companyId',
    });
  }

  if (!isNonEmptyString(payload.taskId)) {
    throw createSubmitError('invalid_payload', 'Invalid taskId: must be a non-empty string.', {
      fieldName: 'taskId',
    });
  }

  if (!isNonEmptyString(payload.taskType) || !ALLOWED_TASK_TYPES.has(payload.taskType)) {
    throw createSubmitError('invalid_payload', 'Invalid taskType: must be one of motion or vision.', {
      fieldName: 'taskType',
    });
  }

  assertGpsArray(payload.routeTimeline, 'routeTimeline');
  if (payload.routeTimeline.length < MIN_ROUTE_POINTS) {
    throw createSubmitError(
      'invalid_payload',
      `Invalid routeTimeline: must contain at least ${MIN_ROUTE_POINTS} GPS points.`,
      { fieldName: 'routeTimeline' }
    );
  }

  if (Array.isArray(payload.gpsStartArray)) {
    assertGpsArray(payload.gpsStartArray, 'gpsStartArray');
  }

  if (Array.isArray(payload.gpsStopArray)) {
    assertGpsArray(payload.gpsStopArray, 'gpsStopArray');
  }

  if (!Number.isInteger(payload.stepCount) || payload.stepCount < 0) {
    throw createSubmitError('invalid_payload', 'Invalid stepCount: must be a non-negative integer.', {
      fieldName: 'stepCount',
    });
  }

  if (typeof payload.isMocked !== 'boolean') {
    throw createSubmitError('invalid_payload', 'Invalid isMocked: must be a boolean.', {
      fieldName: 'isMocked',
    });
  }
}

export async function submitMotionValidationJob(payload) {
  const normalizedPayload = normalizeMotionValidationPayload(payload);
  validateMotionValidationPayload(normalizedPayload);

  let response;
  try {
    response = await fetch(getMotionValidationIngestUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(normalizedPayload),
    });
  } catch (error) {
    throw createSubmitError('network_error', 'No network connection. Please try again.', {
      cause: error,
    });
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status !== 202) {
    const reason =
      data?.errorMessageSafe || data?.reason || data?.error || `Validation request failed (${response.status}).`;
    throw createSubmitError('backend_rejected', reason, {
      statusCode: response.status,
      backendErrorCode: data?.errorCode || null,
      backendReason: reason,
      raw: data || {},
    });
  }

  const jobId = data?.jobId || data?.jobID;
  if (!isNonEmptyString(jobId)) {
    throw createSubmitError(
      'malformed_response',
      'Validation request failed: missing jobId in 202 response.',
      { raw: data || {} }
    );
  }

  return {
    jobId: jobId.trim(),
    status: data?.status || 'accepted',
    contractVersion: data?.contractVersion || null,
    raw: data || {},
  };
}
