# Phase 2 — Async Alignment: Thinking Process

This document captures the **why** behind every design choice in Phase 2.
The phase spec (`02-phase-async.md`) tells you *what* to build; this file
tells you *why those choices are right*, so the principles transfer to
other async pipelines you design later.

Read this alongside the implementation files:
- `src/firebase_config/functions/main.py`
- `src/firebase_config/functions/database/firestore.py`
- `src/firebase_config/functions/services/visual_ingest_service.py`
- `src/firebase_config/functions/services/visual_orchestrator.py`
- `src/api/VisualValidation/visualValidationService.js`
- `src/firebase_config/firestore.rules`
- `src/firebase_config/storage.rules`


## 1. Why migrate to async now — and not earlier

Phase 1 deliberately stayed synchronous. Phase 2 migrates to async. The
timing is not arbitrary.

**The principle.** Async infrastructure has a fixed complexity cost: you
pay it regardless of whether the business logic inside is correct. If you
build the queue before you validate the logic, you end up debugging two
unknowns simultaneously — "is the message routing wrong or is the
computation wrong?" Phase 1's synchronous loop gave us the answer to the
second question first: the motor works, produces sensible verdicts, and
the prompt shape is settled. Only now does it make sense to wrap it in
async infrastructure.

**How it shows up here.**
- `services/visual_validation_service.py` was not modified at all in Phase
  2. Not one line. The motor is correct and frozen.
- Everything that changed is in the plumbing around it: how the image
  gets to the motor (Storage download instead of base64 in the request
  body) and how the verdict gets back to the client (Firestore `onSnapshot`
  instead of an HTTP response).

**Portable lesson.** When you plan a multi-phase migration, phase the
*infrastructure* upgrade separately from the *logic* validation. Doing
both at once doubles your debugging surface area and often pushes the
real product question — "does this actually work?" — to the very end,
when you have the least room to pivot.


## 2. One collection, type-guarded routing — not two collections

The spec left open the question: should visual jobs go into `validation_jobs/`
(shared with walking) or into a new `visual_validation_jobs/` collection?

**The principle.** Multiplying collections multiplies operational surface
area. Every new collection needs its own security rules, its own indexes,
its own composite query thinking, its own monitoring. Collections are
cheap to create and expensive to maintain.

**How it shows up here.**
- Visual jobs land in the same `validation_jobs/{jobId}` collection with
  a `type: "visual"` field.
- Two Firestore triggers listen on the same path — `on_validation_job_created`
  (walking) and `on_visual_validation_job_created` (visual). Each carries
  an early type-guard that routes based on the `type` field.
- The client's `onSnapshot` listener works identically for both validation
  types — same collection path, same status lifecycle.

**Portable lesson.** Before creating a new collection for a new entity
type, ask: "Is this genuinely a different thing, or is it the same thing
with a different payload?" If the lifecycle, the ownership, and the status
machine are the same, use a `type` field and a shared collection. The
uniformity pays forward into monitoring, debugging, and client code.


## 3. Both triggers need a type guard — not just one

Firestore triggers listen on a *path pattern*, not on a *query*. There is
no API to say "fire only when `type == 'visual'`". Every new document in
`validation_jobs/` fires *both* triggers simultaneously.

**The principle.** When two independent handlers listen on the same event
source, each must be responsible for ignoring events that belong to the
other. You cannot rely on one side to "get there first."

**How it shows up here.**
- `on_validation_job_created` (walking): exits early when
  `job_data.get("type") == "visual"`.
- `on_visual_validation_job_created` (visual): exits early when
  `job_data.get("type") != "visual"`.
- Without the walking guard, a visual job document would reach
  `process_validation_job_document_created`, which expects `gpsStartArray`
  and would fail with a `ValueError` — finalizing the visual job as
  `error` before the visual trigger ever got a chance to claim it.

**Portable lesson.** Whenever you share an event bus, message queue, or
Firestore collection between multiple consumers, write the routing as a
guard in *each* consumer. Centralising the routing in a single "dispatcher"
function creates a hidden coupling — both consumers now depend on a third
thing they can't individually control.


## 4. Client uploads to Storage first, then calls ingest

The Phase 2 flow is: upload image → call `ingest_visual_task` → get jobId →
subscribe via `onSnapshot`. The jobId from the backend is not used in the
Storage path.

**The principle.** To use the real Firestore jobId as the Storage filename
(`visual_validations/{userId}/{jobId}.jpg`), the client would need to:
(1) call ingest to receive a jobId, (2) upload the image to that path, (3)
call ingest again (or a separate endpoint) to set `status: "pending"` and
start the trigger. That is three round trips and an intermediate "awaiting
upload" job status — complexity that buys nothing in Phase 2.

**How it shows up here.**
- The client generates a local `uploadId` (`${Date.now()}_${randomString}`)
  solely to create a unique filename inside `visual_validations/{userId}/`.
- The Storage path is passed to `ingest_visual_task`. The backend creates
  the Firestore document with the path as `imagePath` — the trigger reads
  it there.
- The Firestore jobId is the authoritative identity of the validation
  request. The Storage filename is just a pointer to the bytes.

**Portable lesson.** Don't confuse an entity's *identity* with its
*storage key*. The Firestore document IS the validation job. The file in
Storage is a transient input to that job. They don't need to share an ID.
If the spec says "use jobId as the filename," that is a nice-to-have
convention, not a correctness requirement.


## 5. Admin SDK for image reads — signed URLs solve a different problem

The Firestore trigger downloads the image using:
```python
firebase_admin.storage.bucket().blob(image_path).download_as_bytes()
```
A signed URL was considered and rejected.

**The principle.** Signed URLs solve a specific problem: granting *external*
or *unauthenticated* clients temporary read access to a private object.
When the reader is your own server-side code running with full credentials,
signed URLs are pure overhead — they require IAM service account setup,
have a finite lifetime (a bug waiting to happen if the trigger is slow),
and add an extra HTTPS round trip to get the URL before you can download
the file.

**How it shows up here.**
- The Cloud Function runs with the project's default service account,
  which has Storage Admin access automatically.
- `bucket().blob(path).download_as_bytes()` issues a single authenticated
  read directly to the Google Cloud Storage backend. No URL, no expiry,
  no IAM key file.
- The Storage security rule says `allow read: if false` — clients can't
  read images, but the Admin SDK is unaffected.

**Portable lesson.** The decision tree for Storage access:
- *External, unauthenticated client, time-limited* → signed URL.
- *Authenticated user reading their own file* → client SDK with security
  rules.
- *Your own backend service* → Admin SDK. Never signed URLs for your own
  code; the setup cost is never worth it.


## 6. imagePath is ephemeral by design

`imagePath` is written to the Firestore document by the ingest function
and deleted by `finalize_visual_verdict` in the same update that writes the
verdict. It is never present in a finalized job document.

**The principle.** Firestore documents are read by many parties over their
lifetime: the client (via `onSnapshot`), logs, exports, dashboards,
support tooling. Every field you store is a field that *every reader sees*.
Fields that are only meaningful during processing (they are `in-transit`
inputs, not permanent state) should be deleted the moment processing is
done. This is the same discipline that makes us delete GPS arrays from
walking jobs after validation.

**How it shows up here.**
- `VISUAL_JOB_EPHEMERAL_FIELDS = {"imagePath"}` is a declared constant,
  parallel to `VALIDATION_JOB_EPHEMERAL_FIELDS` for walking.
- `finalize_visual_verdict` loops over `VISUAL_JOB_EPHEMERAL_FIELDS` and
  sets each to `firestore.DELETE_FIELD` in the same update that writes
  `verdict` and `status`.
- After finalization, the document contains only: `jobId`, `type`,
  `status`, `userId`, `taskId`, `taskDescription`, `verdict`,
  `finalizedAt`, `createdAt`. No Storage paths, no raw input data.

**Portable lesson.** When you design a job document schema, ask for each
field: "Does this field serve a purpose after the job is processed?" If
no, mark it ephemeral and delete it at finalization. Less data retained =
less to protect, less to explain to auditors, less to confuse future
readers of the data.


## 7. The motor receives base64 — and that is correct in Phase 2

Phase 1 sent base64 directly from the client. Phase 2 uploads a JPEG blob
to Storage, then the trigger downloads the raw bytes and re-encodes them as
base64 before calling `validate_image`. That re-encoding looks redundant.

**The principle.** The motor's public contract is `validate_image(image_base64,
task_description) -> dict`. That contract was established in Phase 1 and
is frozen by spec. Phase 2's job is to change the *transport* of the image,
not the *interface* of the motor. If the trigger were to call the motor
with raw bytes instead, Phase 2 would also become a motor refactor — scope
creep that makes both changes harder to test and review.

**How it shows up here.**
- `visual_orchestrator.py` does exactly one conversion:
  `image_base64 = base64.b64encode(image_bytes).decode("utf-8")`.
- `validate_image` is called with that string, identical to Phase 1.
- The output is identical to Phase 1. The client gets the same
  `{ decision, confidence, reasoning }` verdict shape.

**Portable lesson.** When migrating a feature's *infrastructure* (transport,
queue, trigger) without changing its *logic* (the motor), treat the logic
module's public interface as an immovable wall. Don't chip away at it as
you go — the wall is the proof that you didn't break the logic. If the
interface must change, make that a separate, explicit decision.


## 8. The uncertain → rejected mapping keeps the job status machine simple

The motor can return `decision: "uncertain"`. The orchestrator maps
`"approved"` to job status `"validated"` and everything else — including
`"uncertain"` — to `"rejected"`.

**The principle.** A job status machine should have the minimum number of
terminal states needed by the *clients* of the status, not by the
*producers* of it. The client (the task screen in the app) needs to show
one of three outcomes: success, failure, or error. `"uncertain"` is a
motor-internal nuance, not a user-facing state. Making it a distinct
terminal status would require every `onSnapshot` listener to handle a
fourth case.

**How it shows up here.**
- The Firestore job document's `status` has four values: `pending`,
  `validating`, `validated`, `rejected`. No `uncertain`.
- When the motor returns `decision: "uncertain"`, the verdict object is
  still written verbatim to the job document — `verdict.decision` is
  `"uncertain"`. The *job status* is `"rejected"`.
- The task layer, if it needs to distinguish, can read `verdict.decision`.
  But the onSnapshot listener can treat the job as simply `rejected` and
  show the user a consistent message.

**Portable lesson.** Separate the *output vocabulary* of a model from the
*status vocabulary* of the job pipeline. The model's output can be richer
than the pipeline needs — preserve it in a nested field (`verdict.decision`)
and project it into the pipeline's simpler vocabulary at the mapping layer.


## 9. The Firestore rule's field allowlist prevents verdict injection

The Firestore security rule for `allow create` on `validation_jobs` includes:
```
&& request.resource.data.keys().hasOnly([
    "jobId", "type", "status", "userId",
    "taskId", "imagePath", "taskDescription", "createdAt"
   ]);
```

**The principle.** Walking validation jobs are created server-side by the
`ingest_task` Cloud Function, which runs with full credentials and is
protected by the server/client trust boundary. Visual validation jobs are
created *client-side*, which means a malicious client could attempt to
create a document with `status: "validated"` and `verdict: { decision:
"approved" }` already set — bypassing the motor entirely and awarding
themselves points for nothing.

**How it shows up here.**
- `keys().hasOnly([...])` enforces that the client cannot add ANY field not
  in the allowlist. `verdict`, `finalizedAt`, `errorCode`, and
  `effectsApplied` are all absent from the list.
- `status == "pending"` in the rule means the client cannot create a
  document that starts in a terminal state.
- `userId == request.auth.uid` prevents creating jobs on behalf of other
  users.

**Portable lesson.** When a client is permitted to write directly to a
shared Firestore collection, the security rules are as important as the
application logic. The combination of `keys().hasOnly([...])` +
fixed-value field checks (`status == "pending"`) is the minimum pattern
for protecting a shared job pipeline. Without it, any authenticated user
becomes an implicit admin of the pipeline.


## 10. `allow read: if false` in Storage is safe because Admin SDK ignores rules

The Storage security rule:
```
allow read: if false;
```
looks aggressive. The trigger needs to read the image — doesn't this break it?

**The principle.** Firebase Security Rules for Cloud Storage apply only to
requests made through the Firebase Client SDKs (on mobile and web). The
Firebase Admin SDK, used in Cloud Functions, uses Google Cloud Storage
directly with service account credentials and bypasses the security rules
completely.

**How it shows up here.**
- `firebase_admin.storage.bucket().blob(path).download_as_bytes()` makes
  an authenticated GCS request, not a Firebase SDK request. The Storage
  security rules file is not consulted.
- Blocking client reads means that even if an attacker guesses the exact
  storage path (`visual_validations/{victimUserId}/{uploadId}.jpg`), they
  cannot download another user's validation image from the client SDK.
- The owner-only write rule prevents one user from overwriting another
  user's image in-flight.

**Portable lesson.** When you control who reads from Storage (only your
backend), always set `allow read: if false`. This is the right default for
server-consumed assets. The specific documentation phrase to remember:
"The Firebase Admin SDK bypasses Cloud Storage security rules." Write that
in a comment next to the rule so the next reader doesn't assume the rule
will break the backend.


## 11. Backward compatibility for existing walking jobs — no backfill needed

When Phase 2 landed, thousands of existing `validation_jobs/` documents
had no `type` field. They were created by the walking ingest before the
`type` field was introduced.

**The principle.** The correct backward-compat strategy for a new routing
field is to treat *absence of the field* as equivalent to the *existing
(legacy) type* — not to migrate the data. Migration is expensive, carries
risk, and creates a window of inconsistency. The type-guard can handle
the null case for free.

**How it shows up here.**
- `on_validation_job_created` (walking) exits early only when
  `job_data.get("type") == "visual"`. A document with no `type` field
  returns `None`, which is not `"visual"`, so it falls through to the
  walking handler. No data migration needed.
- `on_visual_validation_job_created` exits early when
  `job_data.get("type") != "visual"`. Legacy documents (type=None)
  safely exit here.
- New walking documents still don't set `type` (the `ingest_task`
  function was not changed). This is fine — they continue to route to
  the walking trigger via the same `None != "visual"` guard.

**Portable lesson.** When you add a discriminator field to an existing
collection, always define a "legacy value" semantics: "documents without
this field are treated as X." Document it explicitly. This avoids dual
maintenance (running live data + migration script) and reduces deployment
risk to zero — the new code is backward-compatible by construction.


## 12. The client subscribes, not the screen

`subscribeToVerdict` returns a cleanup function, not a verdict. The caller
(the task screen) is responsible for managing the subscription lifecycle.

**The principle.** Services don't own lifecycle. React components own their
own lifecycle via `useEffect` and its cleanup. If the service tried to
manage the subscription internally (e.g., auto-unsubscribe after 90
seconds), it would be fighting React's rendering model and making testing
harder. The service provides the *mechanism*; the screen provides the
*policy* (when to start, when to stop, how to show a loading state).

**How it shows up here.**
- `subscribeToVerdict(jobId, onUpdate, options)` returns a `cleanup()`
  function. The caller holds the reference and calls it when the
  component unmounts.
- The timeout guard is internal to the service (90 s by default,
  configurable via `options.timeoutMs`) because it is a *safety net*,
  not *UI policy*. The timeout fires and emits a terminal `error` update
  — the screen sees a terminal status and cleans up the same way it
  handles any terminal status.
- This exactly mirrors `motionValidationService.subscribeToValidationJob`,
  which the team already knows how to use.

**Portable lesson.** In a React Native codebase, the cleanest pattern for
a push-style subscription is a function that accepts a callback and returns
a cleanup function. It maps to `useEffect(() => { return cleanup; }, [])`
exactly. Any service that returns a subscription object or manages its own
lifecycle will inevitably fight React at the component boundary.


## What to take into Phase 3

Phase 3 (`03-phase-generalize.md`) adds configuration-driven support for
multiple visual task types. The same principles apply, but two new ones
become central:

- **The motor is still frozen.** Phase 3 should only change what is passed
  *into* `validate_image` (task description pulled from a config, not
  hardcoded) and what is read from its output (per-task thresholds for
  what counts as `approved`). If Phase 3 ends up modifying the motor's
  internals, stop and ask why.
- **Config is data, not code.** The "visual task types" config should be
  a Firestore document or a static JSON file loaded at cold start — not an
  `if/elif` chain in Python. A new task type should require zero code
  changes. If adding one requires a code change, the generalization was
  incomplete.
- **The Firestore document schema is now a public contract.** At Phase 3,
  multiple screens consume `validation_jobs/` documents. Any schema change
  (adding a field, renaming a field) requires a coordinated update across
  all consumers. Treat the schema as carefully as a public API.
