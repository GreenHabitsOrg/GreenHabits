# Phase 3 — Generalization

## Goal

Enable the motor to support multiple visual task types through
configuration stored in Firestore, without requiring code changes to the
motor itself. Adding a new visual task type should be a data operation,
not a deployment.

This phase is complete when a new visual task type can be added by
creating a Firestore document, and validations for that task type work
end to end through the existing motor.


## Scope

### In scope
- A new Firestore collection, `visual_task_types/`, where each document
  defines a visual task type: its human-readable description, any
  task-specific prompt context, and (optionally) task-specific verdict
  thresholds.
- Motor changes to accept a `taskTypeId` and fetch the corresponding
  configuration at validation time.
- Client changes to pass a `taskTypeId` when creating a validation job.
- Admin tooling (manual Firestore editing is acceptable for Phase 3;
  a dedicated admin UI is out of scope).

### Out of scope
- GPS + image combined validation.
- Fraud detection (EXIF, duplicates, etc.).
- Any Phase 4+ features.


## Configuration shape

### `visual_task_types/{taskTypeId}`
{
id: string,                      // e.g. "recycle_cardboard_cup"
displayName: string,             // user-facing name
taskDescription: string,         // passed to the LLM as-is
promptContext?: string,          // optional extra system-prompt text
minConfidence?: number,          // optional override for verdict threshold
active: boolean,                 // disable a task type without deleting it
createdAt: timestamp,
updatedAt: timestamp
}

The motor reads this document when processing a job and uses it to build
the prompt. No code change is required to add, edit, or disable a task
type.


## Files to create or modify

### Backend

- **`services/visual_validation_service.py`** — add a new function
  signature that accepts a `taskTypeId` in addition to (or instead of) a
  raw `taskDescription`. The service fetches the task type document,
  builds the prompt using its fields, and calls Claude.
- **`database/firestore.py`** — add a helper for fetching a task type
  document by ID with appropriate caching if needed.
- **Trigger (`main.py`)** — update `on_visual_validation_job_created` to
  read `taskTypeId` from the job document and pass it to the service.

### Client

- **`src/api/VisualValidation/visualValidationService.js`** — update the
  job creation method to accept a `taskTypeId`.
- **Task screens** — tasks in the app now reference a `taskTypeId` from
  the task data model. Mapping between in-app tasks and visual task
  types is a task-layer concern, not a motor concern.

### Firestore rules

- `visual_task_types/` is readable by authenticated users (so clients
  can display names if needed) but writable only by admin service
  accounts.
- `validation_jobs/` rules updated to require a valid `taskTypeId`
  reference when `type == "visual"`.


## Acceptance criteria

Phase 3 is complete when all of the following are true:

- Adding a new visual task type requires only creating a Firestore
  document in `visual_task_types/` — no code deployment.
- The existing Phase 1/2 task (cardboard cup, or whatever was used)
  still works, now referenced by a `taskTypeId`.
- At least one additional task type is defined and validated end to end
  to prove the generalization works.
- The motor's core logic is unchanged from Phase 2 except for the shift
  from a raw `taskDescription` input to a `taskTypeId` lookup.


## Open questions

- Whether `taskDescription` should remain as a fallback input for ad-hoc
  validations, or whether `taskTypeId` becomes strictly required.
- Whether task type documents should be cached in-memory in the Cloud
  Function to avoid a Firestore read on every validation.
- Whether the existing in-app "task" concept should be extended to carry
  a `visualTaskTypeId` directly, or whether a separate mapping collection
  is needed.