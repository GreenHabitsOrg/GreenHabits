# Few-Shot Implementation Prompt: Phase 2 — Visual Validation Async Alignment

## Mission

Implement **Phase 2 — Async Alignment** of the GreenHabits Visual Validation feature
as described in `02-phase-async.md`. Phase 1 built a synchronous HTTP endpoint
(`validate_visual_task`). Phase 2 migrates the invocation to the async Firestore
job-document pattern already used by the walking validation pipeline.

**What changes — nothing else:**
- A new HTTP function `ingest_visual_task` creates a Firestore job document and
  returns a `jobId`.
- A new Firestore trigger `on_visual_validation_job_created` processes the job:
  downloads the image from Firebase Storage, calls the motor, writes the verdict
  back, strips `imagePath`.
- The client uploads the image to Storage, calls the ingest endpoint, then listens
  via `onSnapshot` instead of awaiting an HTTP response.
- The Phase 1 `validate_visual_task` endpoint is **deprecated** (marked with a
  TODO comment), not removed yet.

**What does NOT change:**
- `services/visual_validation_service.py` — the motor's public API is frozen.
  Only its caller changes.
- The walking validation pipeline — must keep working unchanged.


## Architecture Rules (apply to every file)

1. `services/visual_validation_service.py` public signature is **frozen**. Do not
   modify it. Call `validate_image(image_base64, task_description)` exactly.
2. The unified collection is `validation_jobs/`. Visual jobs carry `type: "visual"`.
   Do **not** create a separate `visual_validation_jobs/` collection.
3. `imagePath` is ephemeral — written to the job document so the trigger can
   locate the image, deleted at finalization via `firestore.DELETE_FIELD`.
4. `ANTHROPIC_API_KEY` is declared **only on the trigger** function decorator.
   The ingest HTTP function does not need it.
5. Firestore triggers cannot filter on document field values — they fire for ALL
   new documents in the collection. A `type != "visual"` early-exit guard is
   **required** at the top of every visual trigger handler.
6. The trigger downloads the image using `firebase_admin.storage.bucket().blob(path)
   .download_as_bytes()` (Admin SDK). Do **not** use signed URLs.
7. Image retention: delete `imagePath` at finalize (in the same Firestore update
   that writes the verdict). No separate cleanup job.
8. `FIREBASE_STORAGE_BUCKET` is already in the `.env` config. `storage` is NOT yet
   exported from `src/firebase_config/firebase.js` — it must be added there first.
9. No `firestore.rules` or `storage.rules` files exist yet — create them at the
   repo root (alongside `firebase.json`).


## Existing Code Patterns You Must Mirror

### Pattern A — Walking claim + finalize (database/firestore.py)
```python
# Atomically claims a pending job. Returns (True, job_data) or (False, {}).
claimed, job_data = claim_validation_job(job_id)

# Finalizes a job and deletes ephemeral fields in one update.
VALIDATION_JOB_EPHEMERAL_FIELDS = {"gpsStartArray", "gpsStopArray", "stepCount", "isMocked"}

def finalize_validation_job(job_id, status, result_fields, delete_ephemeral=True):
    update = dict(result_fields)
    update["status"] = status
    update["finalizedAt"] = firestore.SERVER_TIMESTAMP
    if delete_ephemeral:
        for field in VALIDATION_JOB_EPHEMERAL_FIELDS:
            update[field] = firestore.DELETE_FIELD
    db.collection("validation_jobs").document(job_id).update(update)
```

### Pattern B — Walking ingest (services/ingest_service.py)
```python
# Thin HTTP handler: validates payload, creates pending job, returns 202 + jobId.
def ingest_task(req):
    body = req.get_json(silent=False)
    parsed = _parse_and_validate_payload(body)      # raises ValueError on bad input
    job_id = _create_validation_job(parsed)         # Firestore write
    return _json_response({"status": "accepted", "jobId": job_id}, 202)
```

### Pattern C — Walking Firestore trigger handler (services/orchestrator_service.py)
```python
def process_validation_job_document_created(event):
    job_id = (event.params or {}).get("jobId")
    claimed, job_data = claim_validation_job(job_id)
    if not claimed:
        return
    try:
        # ... heavy processing
        finalize_validation_job(job_id, "validated", result_fields)
    except ValueError as exc:
        finalize_validation_job(job_id, "error", {"errorCode": "invalid_payload", ...})
    except Exception:
        finalize_validation_job(job_id, "error", {"errorCode": "internal_error", ...})
```

### Pattern D — Walking onSnapshot client (src/api/Tasks/motionValidationService.js)
```javascript
subscribeToValidationJob(jobId, onStatusChange, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_JOB_TIMEOUT_MS;
  let isActive = true;
  let timeoutId = setTimeout(() => { emitUpdate(createTimeoutUpdate(jobId)); cleanup(); }, timeoutMs);
  const ref = doc(db, 'validation_jobs', jobId);
  const unsubscribeSnapshot = onSnapshot(ref,
    (snap) => {
      if (!isActive || !snap.exists()) return;
      const update = normalizeValidationJobUpdate(jobId, snap.data());
      emitUpdate(update);
    },
    (err) => { emitUpdate(createListenerErrorUpdate(jobId, err)); cleanup(); }
  );
  return cleanup;
}
```


---

## Few-Shot Examples

---

### Example 1 — main.py: register trigger + ingest, deprecate sync endpoint

**Task:** Add `ingest_visual_task` HTTP function and `on_visual_validation_job_created`
Firestore trigger. Deprecate `validate_visual_task` with a TODO comment.

```python
# ── New imports to add at the top of main.py ────────────────────────────────
from services.visual_ingest_service import ingest_visual_task as _ingest_visual_task
from services.visual_orchestrator import process_visual_validation_job


# ---------------------------------------------------------------------------
# Visual Validation — Phase 2 Ingest
# POST { userId, taskId, imagePath, taskDescription } → 202 + jobId
# The client uploads the image to Storage first, then calls this.
# ---------------------------------------------------------------------------
@https_fn.on_request(timeout_sec=30, memory=MemoryOption.MB_256)
def ingest_visual_task(req: https_fn.Request) -> https_fn.Response:
    """Creates a visual validation job document. Returns 202 + jobId."""
    return _ingest_visual_task(req)


# ---------------------------------------------------------------------------
# Visual Validation — Phase 2 Firestore Trigger
# Fires on any new document in validation_jobs/. Type guard inside handler.
# ---------------------------------------------------------------------------
@firestore_fn.on_document_created(
    document="validation_jobs/{jobId}",
    secrets=[ANTHROPIC_API_KEY],
    timeout_sec=120,
    memory=MemoryOption.MB_512,
)
def on_visual_validation_job_created(event: firestore_fn.Event) -> None:
    """Processes visual validation jobs. Exits early for non-visual types."""
    job_data = event.data.to_dict() if event.data else {}
    if job_data.get("type") != "visual":
        return  # Walking jobs are handled by on_validation_job_created.
    process_visual_validation_job(event)


# ---------------------------------------------------------------------------
# Visual Validation — Phase 1 Motor (DEPRECATED)
# TODO: Remove validate_visual_task once all clients use ingest_visual_task.
# ---------------------------------------------------------------------------
@https_fn.on_request(
    secrets=[ANTHROPIC_API_KEY],
    timeout_sec=60,
    memory=MemoryOption.MB_512,
)
def validate_visual_task(req: https_fn.Request) -> https_fn.Response:
    """DEPRECATED (Phase 1). Use ingest_visual_task instead."""
    # ... body unchanged from Phase 1
```

**Key decision — type guard is not optional:** `@firestore_fn.on_document_created(document="validation_jobs/{jobId}")` fires for every document created in the collection — there is no field-value filter in the decorator pattern. Both the walking trigger (`on_validation_job_created`) and the visual trigger (`on_visual_validation_job_created`) listen to the same collection. Without the `if job_data.get("type") != "visual": return` guard, the visual trigger would attempt to process walking jobs and vice versa. The guard is the routing mechanism.


---

### Example 2 — database/firestore.py: visual Firestore helpers

**Task:** Add `create_visual_validation_job()` and `finalize_visual_verdict()` to
`database/firestore.py`, following the existing ephemeral-field deletion pattern.

```python
# ── Add to database/firestore.py ────────────────────────────────────────────

# imagePath is the only ephemeral field for visual jobs.
# It is deleted at finalization exactly like gpsStartArray is for walking jobs.
VISUAL_JOB_EPHEMERAL_FIELDS = {"imagePath"}


def create_visual_validation_job(
    user_id: str,
    task_id: str,
    image_path: str,
    task_description: str,
) -> str:
    """Write a pending visual validation job document. Returns the jobId."""
    db = get_firestore_client()
    job_ref = db.collection("validation_jobs").document()
    job_ref.set({
        "jobId":           job_ref.id,
        "type":            "visual",
        "status":          "pending",
        "userId":          user_id,
        "taskId":          task_id,
        "imagePath":       image_path,       # Storage path — stripped at finalize.
        "taskDescription": task_description,
        "createdAt":       firestore.SERVER_TIMESTAMP,
    })
    logger.info("Visual job created: jobId=%s userId=%s", job_ref.id, user_id)
    return job_ref.id


def finalize_visual_verdict(
    job_id: str,
    status: str,                 # "validated" | "rejected" | "error"
    result_fields: Dict[str, Any],
) -> None:
    """Write verdict, set final status, and strip imagePath in one update."""
    db = get_firestore_client()
    job_ref = db.collection("validation_jobs").document(job_id)
    update = dict(result_fields)
    update["status"] = status
    update["finalizedAt"] = firestore.SERVER_TIMESTAMP
    for field in VISUAL_JOB_EPHEMERAL_FIELDS:
        update[field] = firestore.DELETE_FIELD   # Same pattern as walking finalize.
    job_ref.update(update)
```

**Key decision — `imagePath` lifetime:** The Storage path is written to the job document so the trigger can locate the image. Once the verdict is written, the path is deleted in the same Firestore update (`firestore.DELETE_FIELD`). This matches the spec's "delete at finalize" requirement and mirrors how the walking pipeline deletes `gpsStartArray`/`gpsStopArray` after processing.


---

### Example 3 — services/visual_ingest_service.py (new file)

**Task:** Create `services/visual_ingest_service.py`. Validates payload, creates the
Firestore job document, returns 202 + jobId. Zero business logic — no motor calls.

```python
"""
Visual Validation Ingest Service (Phase 2)
==========================================
HTTP ingest for visual validation jobs. Mirror of ingest_service.py.

Contract:
- Client calls AFTER uploading the image to Firebase Storage.
- Validates presence of all required string fields.
- Creates a pending visual validation job in Firestore.
- Returns 202 + { status: "accepted", jobId }.
- Does not call the motor or read the image.
"""

import json
import logging
from typing import Any, Dict

from firebase_functions import https_fn
from database.firestore import create_visual_validation_job

logger = logging.getLogger(__name__)


def _json_response(payload: Dict[str, Any], status_code: int = 200) -> https_fn.Response:
    return https_fn.Response(
        response=json.dumps(payload),
        status=status_code,
        headers={"Content-Type": "application/json"},
    )


def _require_string(data: Dict[str, Any], field: str) -> str:
    value = data.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing or invalid '{field}': must be a non-empty string.")
    return value.strip()


def ingest_visual_task(req: https_fn.Request) -> https_fn.Response:
    """
    HTTP POST handler for visual validation ingest.

    Expected body:
      { userId, taskId, imagePath, taskDescription }

    Steps:
      1. Enforce POST.
      2. Parse and structurally validate JSON body.
      3. Create pending visual job in Firestore.
      4. Return 202 + { jobId }.
    """
    if req.method != "POST":
        return _json_response({"status": "error", "reason": "Use POST."}, 405)

    try:
        body = req.get_json(silent=False)
    except Exception:
        return _json_response({"status": "error", "reason": "Malformed JSON."}, 400)

    if not isinstance(body, dict):
        return _json_response({"status": "error", "reason": "Body must be a JSON object."}, 400)

    try:
        user_id          = _require_string(body, "userId")
        task_id          = _require_string(body, "taskId")
        image_path       = _require_string(body, "imagePath")
        task_description = _require_string(body, "taskDescription")
    except ValueError as exc:
        return _json_response({"status": "error", "reason": str(exc)}, 422)

    try:
        job_id = create_visual_validation_job(
            user_id=user_id,
            task_id=task_id,
            image_path=image_path,
            task_description=task_description,
        )
    except Exception:
        logger.exception("Failed to create visual validation job.")
        return _json_response(
            {"status": "error", "reason": "Internal error creating job."},
            500,
        )

    return _json_response({
        "status":  "accepted",
        "jobId":   job_id,
        "message": "Listen to validation_jobs/{jobId} for real-time verdict.",
    }, 202)
```

**Key decision — thin ingest:** The ingest function creates the document and exits. It does not read the image, call the motor, or know anything about Claude. The Firestore trigger fires automatically and handles everything else. This is the same contract as `ingest_task` for walking validation.


---

### Example 4 — services/visual_orchestrator.py (new file)

**Task:** Create `services/visual_orchestrator.py`. Claims the job, downloads the image
from Firebase Storage using the Admin SDK, calls the unchanged motor, and writes the
verdict. Handles three distinct failure modes: Storage read failure, motor failure,
unexpected error.

```python
"""
Visual Validation Orchestrator (Phase 2)
=========================================
Firestore trigger handler for visual validation jobs.
Called from on_visual_validation_job_created in main.py.

Responsibilities:
- Claim the job atomically (idempotency guard).
- Download image bytes from Firebase Storage via Admin SDK.
- Call validate_image (motor — unchanged from Phase 1).
- Write verdict + set final status via finalize_visual_verdict.
- Strip imagePath (handled inside finalize_visual_verdict).
"""

import base64
import logging

from firebase_functions import firestore_fn
from firebase_admin import storage as admin_storage

from database.firestore import claim_validation_job, finalize_visual_verdict
from services.visual_validation_service import validate_image

logger = logging.getLogger(__name__)


def process_visual_validation_job(event: firestore_fn.Event) -> None:
    """Entry point called by on_visual_validation_job_created trigger."""
    job_id = (event.params or {}).get("jobId")
    if not isinstance(job_id, str) or not job_id.strip():
        logger.warning("Trigger fired with missing or invalid jobId in params.")
        return

    # ── Claim atomically. Exits if already claimed or job not pending. ────────
    claimed, job_data = claim_validation_job(job_id)
    if not claimed:
        logger.info("Job %s already claimed or not pending — skipping.", job_id)
        return

    image_path       = job_data.get("imagePath", "")
    task_description = job_data.get("taskDescription", "")

    # ── 1. Download image from Firebase Storage (Admin SDK). ──────────────────
    # Admin SDK bypasses Storage security rules — no signed URL needed.
    try:
        bucket = admin_storage.bucket()
        blob = bucket.blob(image_path)
        image_bytes = blob.download_as_bytes()
        image_base64 = base64.b64encode(image_bytes).decode("utf-8")
    except Exception:
        logger.exception(
            "Storage download failed for job=%s path=%s", job_id, image_path
        )
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "storage_error",
            "errorMessageSafe": "Could not load image for validation.",
        })
        return

    # ── 2. Call the motor (signature unchanged from Phase 1). ─────────────────
    try:
        verdict = validate_image(
            image_base64=image_base64,
            task_description=task_description,
        )
    except ValueError:
        logger.exception("Motor received invalid inputs for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "invalid_input",
            "errorMessageSafe": "Validation inputs were invalid.",
        })
        return
    except RuntimeError:
        logger.exception("Motor failed (Claude API / parsing) for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "motor_error",
            "errorMessageSafe": "Visual validation failed. Please try again.",
        })
        return
    except Exception:
        logger.exception("Unexpected error in motor for job=%s.", job_id)
        finalize_visual_verdict(job_id, "error", {
            "errorCode":        "internal_error",
            "errorMessageSafe": "Internal error during visual validation.",
        })
        return

    # ── 3. Write verdict. ─────────────────────────────────────────────────────
    # Map motor decision to job status:
    #   "approved"  → "validated"
    #   "rejected"  → "rejected"
    #   "uncertain" → "rejected" (task layer handles uncertain verdicts)
    decision = verdict.get("decision")
    job_status = "validated" if decision == "approved" else "rejected"
    finalize_visual_verdict(job_id, job_status, {"verdict": verdict})
    logger.info(
        "Job %s finalized: status=%s decision=%s confidence=%.2f",
        job_id, job_status, decision, verdict.get("confidence", 0.0),
    )
```

**Key decision — Admin SDK for Storage:** `firebase_admin.storage.bucket().blob(path).download_as_bytes()` reads the image with server-side credentials, bypassing Storage security rules entirely. Signed URLs are unnecessary and add IAM complexity (service account key requirement). The raw bytes are base64-encoded to satisfy `validate_image`'s existing interface — preserving the motor's Phase 1 contract.

**Key decision — uncertain → rejected:** Phase 2 does not introduce a new "uncertain" terminal job status. The task layer (not this feature) decides what to do with uncertain verdicts. Setting `status = "rejected"` for uncertain decisions lets the client present a single clear outcome, while `verdict.decision == "uncertain"` in the verdict object gives the task layer full detail if it needs it.


---

### Example 5 — src/firebase_config/firebase.js + visualValidationService.js

#### Step A — Add storage export to firebase.js

`storage` is currently missing from `firebase.js`. Add it before touching the service.

```javascript
// firebase.js — add these two lines:
import { getStorage } from "firebase/storage";        // new import
export const storage = getStorage(app);                // new export
// (auth and db exports remain unchanged)
```

#### Step B — Replace visualValidationService.js (async pattern)

```javascript
import { ref as storageRef, uploadBytes } from 'firebase/storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { storage, db } from '../../firebase_config/firebase';
import { FIREBASE_PROJECT_ID, VISUAL_INGEST_FUNCTION_URL } from '@env';

const VISUAL_JOBS_COLLECTION = 'validation_jobs';
const DEFAULT_VERDICT_TIMEOUT_MS = 90_000;
const TERMINAL_STATUSES = new Set(['validated', 'rejected', 'error']);

function createVisualError(code, message, meta = {}) {
  const err = new Error(message);
  err.name = 'VisualValidationError';
  err.code = code;
  Object.assign(err, meta);
  return err;
}

function getIngestUrl() {
  if (VISUAL_INGEST_FUNCTION_URL?.trim()) return VISUAL_INGEST_FUNCTION_URL.trim();
  if (!FIREBASE_PROJECT_ID?.trim())
    throw createVisualError('config_error', 'Missing Firebase project configuration.');
  return `https://us-central1-${FIREBASE_PROJECT_ID}.cloudfunctions.net/ingest_visual_task`;
}

async function _uploadImageToStorage(userId, imageUri) {
  // Generate a unique path per upload. The real jobId comes from the backend
  // after the ingest call — the storage path uses a client-generated upload ID.
  const uploadId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const path = `visual_validations/${userId}/${uploadId}.jpg`;
  const ref = storageRef(storage, path);
  const fetchRes = await fetch(imageUri);   // works for local file:// URIs in RN
  const blob = await fetchRes.blob();
  await uploadBytes(ref, blob, { contentType: 'image/jpeg' });
  return path;
}

export const visualValidationService = {
  /**
   * Upload image to Storage, then create a Firestore job document.
   * Returns the jobId. Call subscribeToVerdict(jobId, cb) immediately after.
   *
   * @param {{ userId, taskId, imageUri, taskDescription }} params
   * @returns {Promise<string>} jobId
   */
  async submitValidation({ userId, taskId, imageUri, taskDescription }) {
    if (!userId || !taskId || !imageUri || !taskDescription) {
      throw createVisualError('invalid_payload', 'All fields are required.');
    }

    let imagePath;
    try {
      imagePath = await _uploadImageToStorage(userId, imageUri);
    } catch (err) {
      throw createVisualError(
        'upload_failed',
        'Image upload failed. Please try again.',
        { cause: err }
      );
    }

    let response;
    try {
      response = await fetch(getIngestUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, taskId, imagePath, taskDescription }),
      });
    } catch (err) {
      throw createVisualError(
        'network_error',
        'No network connection. Please try again.',
        { cause: err }
      );
    }

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.jobId) {
      throw createVisualError(
        'ingest_failed',
        data?.reason ?? `Validation submission failed (${response.status}).`
      );
    }

    return data.jobId;
  },

  /**
   * Subscribe to real-time verdict updates for a job.
   * Mirrors motionValidationService.subscribeToValidationJob exactly.
   * Returns a cleanup function — call it to cancel the subscription.
   *
   * onUpdate is called with: { status, verdict, errorCode, errorMessageSafe }
   *   status: "pending" | "validating" | "validated" | "rejected" | "error"
   *   verdict: { decision, confidence, reasoning } | null
   */
  subscribeToVerdict(jobId, onUpdate, options = {}) {
    if (!jobId) throw new Error('jobId is required.');
    if (typeof onUpdate !== 'function') throw new Error('onUpdate must be a function.');

    const timeoutMs =
      Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : DEFAULT_VERDICT_TIMEOUT_MS;

    let active = true;
    let timeoutId = null;
    let unsubFirestore = () => {};

    const cleanup = () => {
      if (!active) return;
      active = false;
      clearTimeout(timeoutId);
      unsubFirestore();
    };

    const emit = (update) => {
      if (!active) return;
      try {
        onUpdate(update);
      } catch (e) {
        console.error('[visualValidationService] onUpdate callback threw:', e);
      }
      if (TERMINAL_STATUSES.has(update.status)) cleanup();
    };

    timeoutId = setTimeout(() => {
      emit({
        status: 'error',
        verdict: null,
        errorCode: 'timeout',
        errorMessageSafe: 'Validation timed out. Please try again.',
      });
    }, timeoutMs);

    unsubFirestore = onSnapshot(
      doc(db, VISUAL_JOBS_COLLECTION, jobId),
      (snap) => {
        if (!active || !snap.exists()) return;
        const d = snap.data();
        emit({
          status:           d?.status ?? 'pending',
          verdict:          d?.verdict ?? null,
          errorCode:        d?.errorCode ?? null,
          errorMessageSafe: d?.errorMessageSafe ?? null,
        });
      },
      (err) => {
        emit({
          status:           'error',
          verdict:          null,
          errorCode:        'listener_error',
          errorMessageSafe: 'Realtime connection failed. Please try again.',
        });
        cleanup();
      }
    );

    return cleanup;
  },
};
```

**Key decision — two-step client flow:** The client uploads the image first (getting a Storage path), then calls the ingest endpoint with that path. The alternative (client calling ingest first to get a jobId, then uploading to `{userId}/{jobId}.jpg`) requires an intermediate job status like `"uploading"` and adds a Firestore update step. The two-step approach (upload → ingest) is simpler and avoids orphaned job documents when uploads fail.

**Key decision — `fetch(imageUri).blob()` in React Native:** Expo's `fetch` implementation handles local file URIs (`file:///...`) from `expo-image-picker`. The resulting `Blob` is accepted directly by Firebase's `uploadBytes`. This avoids base64 encoding (~33% overhead) and removes the request body size limit that made base64 a liability at Phase 2 scale.

**Key decision — `VISUAL_INGEST_FUNCTION_URL` env var:** Add this to `.env` and `.env.example`. It follows the same pattern as `MOTION_VALIDATION_FUNCTION_URL`.


---

### Example 6 — firestore.rules (create new file)

**Task:** Create `firestore.rules` with a rule for `validation_jobs/` that:
- Allows authenticated users to CREATE visual jobs (exact field allowlist, own userId).
- Allows authenticated users to READ only their own jobs (for `onSnapshot`).
- Blocks all client-side UPDATE and DELETE.

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // ── Visual Validation Jobs ───────────────────────────────────────────────
    // Walking jobs are created by the ingest_task Cloud Function (server-side,
    // bypasses rules). Visual jobs are created by the client after image upload.
    match /validation_jobs/{jobId} {

      // Clients may create their own visual validation jobs.
      // The allowlist enforces the exact Phase 2 document shape —
      // no extra fields can be injected at creation time.
      allow create: if request.auth != null
        && request.resource.data.type == "visual"
        && request.resource.data.status == "pending"
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.keys().hasOnly([
            "jobId", "type", "status", "userId",
            "taskId", "imagePath", "taskDescription", "createdAt"
           ]);

      // Clients may read only their own jobs.
      // onSnapshot listens on the client's own jobId — this is the only
      // read path the client needs.
      allow read: if request.auth != null
        && resource.data.userId == request.auth.uid;

      // No client-side updates or deletes.
      // The Firestore trigger uses the Admin SDK, which bypasses these rules,
      // so denying client updates has zero impact on the backend workflow.
      allow update, delete: if false;
    }
  }
}
```

**Key decision — `keys().hasOnly([...])`:** Prevents the client from injecting arbitrary fields (e.g., `verdict`, `status: "validated"`) at document creation time. Without this guard, a malicious client could create a pre-approved verdict. The walking ingest avoids this problem because the HTTP function creates the document server-side — the visual ingest creates it client-side, so the rules must be strict.


---

### Example 7 — storage.rules (create new file)

**Task:** Create `storage.rules`. Allow the authenticated user to write their own
validation image. Block all client reads — the trigger reads via Admin SDK.

```
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {

    // ── Visual Validation Images ─────────────────────────────────────────────
    // Path: visual_validations/{userId}/{fileName}
    // The client uploads before calling ingest_visual_task.
    // The trigger downloads via Admin SDK (bypasses these rules).
    match /visual_validations/{userId}/{fileName} {

      // Owner can upload their own image.
      // Enforced constraints: JPEG only, 5 MB max.
      allow write: if request.auth != null
        && request.auth.uid == userId
        && request.resource.contentType == 'image/jpeg'
        && request.resource.size <= 5 * 1024 * 1024;

      // No client reads.
      // The backend trigger uses the Admin SDK and does not need a download URL.
      // Blocking client reads prevents any user from downloading another user's
      // validation image.
      allow read: if false;
    }
  }
}
```

**Key decision — `allow read: if false`:** The Cloud Function trigger downloads the image using `firebase_admin.storage.bucket().blob(path).download_as_bytes()`. The Admin SDK has unconditional server-side access and is unaffected by Storage security rules. Denying client reads is safe and prevents cross-user image access without any backend impact.


---

## Implementation Checklist

Read each file's current state before writing any code.

### Backend — `src/firebase_config/functions/`

- [ ] `database/firestore.py` — add `VISUAL_JOB_EPHEMERAL_FIELDS`, `create_visual_validation_job`, `finalize_visual_verdict` (Example 2)
- [ ] `services/visual_ingest_service.py` — create (Example 3)
- [ ] `services/visual_orchestrator.py` — create (Example 4)
- [ ] `main.py` — add `ingest_visual_task` function, `on_visual_validation_job_created` trigger, deprecate `validate_visual_task` (Example 1)

### Client — `GreenHabits/src/`

- [ ] `firebase_config/firebase.js` — add `getStorage` import and `storage` export (Example 5, Step A)
- [ ] `api/VisualValidation/visualValidationService.js` — replace sync HTTP pattern with async Storage + onSnapshot (Example 5, Step B)
- [ ] `.env` and `.env.example` — add `VISUAL_INGEST_FUNCTION_URL` entry

### Rules (create at repo root, next to firebase.json)

- [ ] `firestore.rules` — create (Example 6)
- [ ] `storage.rules` — create (Example 7)

### Verify before marking complete

- Walking pipeline (`on_validation_job_created`, `process_validation_job_document_created`) continues to work unchanged — the visual trigger's type guard ensures no interference.
- `validate_visual_task` (Phase 1 sync endpoint) still deploys — it is deprecated, not removed.
- `services/visual_validation_service.py` is NOT modified.
- `imagePath` does not appear in any finalized job document (verify `finalize_visual_verdict` deletes it).
- No `ANTHROPIC_API_KEY` reference appears in `ingest_visual_task` or client code.
