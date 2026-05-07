# Phase 2 — Async Alignment

## Goal

Migrate the visual validation motor from a synchronous HTTP call to the
asynchronous job-document pattern already used by the walking validation
pipeline. The motor itself does not change — only how it is invoked and
how the verdict reaches the client.

This phase is complete when a verdict is delivered to the client through
a Firestore snapshot listener rather than an HTTP response.


## Scope

### In scope
- A new Firestore collection, `validation_jobs/`, used by both walking
  and visual validation — distinguished by a `type` field on each
  document.
- A new Firestore trigger for visual validation jobs.
- Refactoring the `validate_visual_task` HTTP function into an ingest
  function that creates a job document and returns a `jobId`.
- Client-side switch from awaiting an HTTP response to listening on the
  job document via `onSnapshot`.
- Firestore security rules for the `validation_jobs/` collection covering
  the new `type: "visual"` case.
- Firebase Storage introduction for image delivery, replacing base64 in
  the request body. (Base64 is fine for Phase 1; at Phase 2 scale it
  becomes a liability — request size limits, log bloat, and retry cost.)

### Out of scope (deferred)
- Configuration-driven multiple task types (Phase 3).
- Retention policies for uploaded images beyond "delete after job
  finalizes."
- Advanced status tracking beyond `pending | validated | rejected | error`.


## Architecture
The motor service (`services/visual_validation_service.py`) is unchanged.
It remains a pure function that takes an image and a task description and
returns a verdict. Only its caller changes.


## Collection design

### `validation_jobs/{jobId}`

Unified collection for all validation types. Document shape:

{
type: "walking" | "visual",
status: "pending" | "validated" | "rejected" | "error",
userId: string,
createdAt: timestamp,
// type-specific fields
// (visual)
imagePath?: string,          // Firebase Storage path, stripped after finalize
taskDescription?: string,
// result (written by trigger)
verdict?: { decision, confidence, reasoning },
errorMessage?: string
}

The walking validation pipeline may need a light migration to set
`type: "walking"` on its existing documents, or the trigger can treat
documents without a `type` field as walking jobs for backward
compatibility. The phase file should propose one approach, not both.


## Files to create or modify

### Backend (`src/firebase_config/functions/`)

- **`main.py`** — remove the synchronous `validate_visual_task` HTTP
  function. Add a new Firestore trigger, `on_visual_validation_job_created`,
  that fires on document creation where `type == "visual"`.
- **`services/visual_validation_service.py`** — unchanged public API.
- **`services/ingest_service.py`** or equivalent — add a helper for
  creating visual validation jobs if one does not already exist for the
  walking case.
- **`database/firestore.py`** — add helpers for writing visual verdicts
  and stripping sensitive fields, following the walking validation pattern.

### Client (`src/`)

- **`src/api/VisualValidation/visualValidationService.js`** — replace
  the HTTP call with: upload image to Storage, create job document,
  return the jobId. Add a second method `subscribeToVerdict(jobId,
  callback)` that wraps `onSnapshot`.
- **Task screen** — update the existing flow to use the new async
  pattern: show a "validating..." state while waiting for the snapshot.

### Firestore rules

- Update `firestore.rules` to allow authenticated users to create
  documents in `validation_jobs/` where `type == "visual"` and
  `userId == request.auth.uid`, and to read only their own jobs.
- Verdict and status fields must be writable only by the trigger
  (server-side), not by the client.

### Firebase Storage rules

- New path: `visual_validations/{userId}/{jobId}.jpg` — writable by the
  authenticated user whose UID matches, readable only by server-side
  code.


## Acceptance criteria

Phase 2 is complete when all of the following are true:

- The synchronous HTTP endpoint from Phase 1 is removed or clearly
  deprecated.
- A user action creates a Firestore job document and uploads an image to
  Storage.
- The trigger fires, calls the motor, and writes the verdict back to the
  job document within the same function execution.
- The client receives the verdict via `onSnapshot` without polling.
- Sensitive input fields (`imagePath`, raw inputs) are stripped from the
  job document after finalization, matching the privacy pattern used by
  the walking validation pipeline.
- Firestore and Storage security rules prevent unauthorized reads and
  writes.
- The walking validation pipeline continues to work unchanged (or with
  the minimal, documented migration described in this spec).


## Open questions

- Whether the `validation_jobs/` collection should be unified or kept
  separate (`visual_validation_jobs/`), pending a review of existing
  walking validation code and any downstream consumers.
- Exact retention window for images in Storage — immediately after
  verdict, after N minutes, or at end of day. The default assumption is
  "delete at finalize" but confirm with product.
- Whether the trigger should read the image directly from Storage using
  the Admin SDK, or whether a signed URL is preferred.