# Motion Validation Contract v2 (Phase 1)

Status: Active
Owner: Backend + Mobile
Scope: Async motion validation pipeline (`ingest_task` -> `validation_jobs/{jobId}` -> Firestore trigger)

## 1) Single Entrypoint Policy

Supported endpoint for mobile motion validation:
- `POST /ingest_task`

Deprecated endpoint:
- `POST /validate_walking_task_http`

Phase 1 deprecation behavior:
- The legacy endpoint is kept as a compatibility alias.
- The legacy endpoint is routed to `ingest_task` (no separate synchronous validation path).
- Calls to the legacy endpoint emit deprecation warning logs and response headers.

## 2) Request Contract (Client -> Ingest)

Canonical payload:

```json
{
  "userId": "string",
  "companyId": "string",
  "taskId": "string",
  "taskType": "motion",
  "routeTimeline": [
    { "latitude": 44.43, "longitude": 26.10, "timestamp": 1714489200000 }
  ],
  "stepCount": 3200,
  "isMocked": false
}
```

Rules:
- `routeTimeline` is the canonical route field.
- `routeTimeline` must contain at least 2 points.
- Each point must include numeric `latitude`, `longitude`, `timestamp`.
- `taskType` allowed values: `motion`, `vision`.

Temporary compatibility parser (deprecated input shape):
- `gpsStartArray` + `gpsStopArray`
- alias: `startArray` + `stopArray`

Compatibility policy:
- Client should migrate to `routeTimeline` only.
- Server accepts old split arrays during migration window.

## 3) Ingest HTTP Responses

Accepted response:

```json
{
  "status": "accepted",
  "jobId": "generated-job-id",
  "contractVersion": "v2",
  "message": "Validation job queued. Listen to validation_jobs/{jobId} for real-time updates."
}
```

Error response shape:

```json
{
  "status": "error",
  "errorCode": "invalid_payload",
  "errorMessageSafe": "Human-readable English message",
  "reason": "Human-readable English message"
}
```

Notes:
- `reason` is kept as a compatibility alias.
- New clients should use `errorCode` + `errorMessageSafe`.

## 4) Validation Job Lifecycle

Allowed statuses:
- Non-terminal: `pending`, `validating`
- Terminal: `validated`, `rejected`, `error`

## 5) Terminal Result Schema (`validation_jobs/{jobId}`)

All terminal outcomes MUST include:
- `status`
- `result` object
- `metrics` object

Canonical terminal fields:

```json
{
  "status": "validated|rejected|error",
  "result": {
    "version": "v2",
    "status": "validated|rejected|error",
    "code": "stable_english_code",
    "message": "Safe English message",
    "metrics": {
      "distanceKm": 1.234,
      "durationHours": 0.456,
      "averageSpeedKmh": 2.71,
      "stepsPerKm": 1800.0,
      "stepCount": 2200,
      "co2SavedKg": 0.148,
      "pointsEarned": 1
    }
  },
  "resultCode": "stable_english_code",
  "resultMessage": "Safe English message",
  "metrics": {
    "distanceKm": 1.234,
    "durationHours": 0.456,
    "averageSpeedKmh": 2.71,
    "stepsPerKm": 1800.0,
    "stepCount": 2200,
    "co2SavedKg": 0.148,
    "pointsEarned": 1
  }
}
```

Legacy compatibility aliases still written during migration:
- `rejectionReasonCode`, `rejectionReason` for `rejected`
- `errorCode`, `errorMessageSafe` for `error`
- `distanceKm`, `durationHours`, `averageSpeedKmh`, `stepsPerKm`, `co2SavedKg`, `pointsEarned`

## 6) Stable English Codes

Rejection codes:
- `mocked_gps_detected`
- `distance_too_short`
- `no_steps_detected`
- `steps_per_km_too_low`
- `speed_too_high`

Error codes:
- `invalid_payload`
- `internal_error`

Success code:
- `validated`

## 7) Migration Checklist

Backend:
- Use `ingest_task` as single entry flow.
- Keep legacy endpoint only as deprecated alias.
- Emit deprecation warning logs for legacy usage.
- Ensure all terminal jobs include `result` + `metrics`.

Mobile client:
- Submit canonical `routeTimeline`.
- Consume `result.code`, `result.message`, `result.metrics`.
- Keep temporary fallback for legacy fields during rollout.

Operations:
- Monitor deprecated endpoint calls until they reach zero.
- Remove deprecated endpoint after migration window closes.
