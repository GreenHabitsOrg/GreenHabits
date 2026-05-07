# Phase 1 — The Motor

## Goal

Build the minimum viable implementation of the visual validation motor: a
Cloud Function endpoint that receives an image and a task description,
sends them to Claude's vision API, and returns a structured verdict.

This phase is complete when a user can tap a button in the app, take a
photo, and receive back a verdict from the backend — end to end, on a real
device.


## Scope

### In scope
- A new Python Cloud Function that accepts an image (as base64) and a task
  description, and returns a structured verdict.
- The core service module that handles the Claude API call, prompt
  construction, and response parsing.
- Minimal client-side wiring: camera permission handling, image capture,
  base64 encoding, calling the endpoint, and displaying the verdict.
- The existing button that starts the task is already in place; this phase
  connects it to the camera + backend flow.
- Firebase Functions secret setup for the Anthropic API key.
- The `anthropic` Python SDK added to `requirements.txt`.

### Out of scope (deferred to later phases)
- Firestore job documents, triggers, and `onSnapshot` listeners (Phase 2).
- Firebase Storage upload (Phase 2 may or may not introduce this).
- Configuration-driven multiple task types (Phase 3).
- Retry logic, rate limiting, and advanced error handling beyond basic
  try/except with clear error messages.
- Any persistence of the image or verdict beyond the HTTP response cycle.


## Architecture
The call is fully synchronous. There is no job queue, no Firestore write,
no trigger.


## Verdict schema

The verdict returned by the motor has exactly these three fields:

```json
{
  "decision": "approved" | "rejected" | "uncertain",
  "confidence": 0.0 - 1.0,
  "reasoning": "string in Romanian"
}
```

- `decision` — Claude's judgment on whether the image satisfies the task.
- `confidence` — Claude's self-reported confidence in its decision.
- `reasoning` — A short Romanian-language explanation of why Claude reached
  this decision.

Structured output is enforced using Claude's tool use mechanism. The motor
must not accept free-form text responses; if structured parsing fails, the
motor returns an error, not a degraded verdict.


## Files to create or modify

### Backend (`src/firebase_config/functions/`)

- **`main.py`** — add a new HTTP function `validate_visual_task`. Follow the
  same style as `ingest_task` and `validate_walking_task_http`. This
  function is a thin wrapper: it reads the request body, calls
  `visual_validation_service`, and returns the verdict as JSON.
- **`services/visual_validation_service.py`** — new module. Exposes one
  public function, `validate_image(image_base64: str, task_description:
  str) -> dict`. Handles prompt construction, the Claude API call, and
  structured response parsing.
- **`requirements.txt`** — add `anthropic` (latest stable version).
- **Firebase secret** — set `ANTHROPIC_API_KEY` via
  `firebase functions:secrets:set ANTHROPIC_API_KEY`. The function must
  declare this secret in its decorator so it is available at runtime.

### Client (`src/`)

- **`src/api/VisualValidation/visualValidationService.js`** — new service
  module following the existing service-layer pattern (flat object with
  async methods). Exposes one method: `validateImage(imageBase64,
  taskDescription)` which posts to the Cloud Function and returns the
  verdict.
- **Task screen (existing)** — wire the existing "start task" button to:
  request camera permissions via `expo-image-picker`, launch the camera,
  receive the photo, convert to base64, call `visualValidationService`,
  and display the verdict on screen.

The client display of the verdict in Phase 1 can be minimal — a simple
text view showing `decision`, `confidence`, and `reasoning` is sufficient.
Polished UI is not a Phase 1 concern.


## The Claude API call

- **Model:** `claude-haiku-4-5` (or the current Haiku model; confirm via
  Anthropic's model list before implementing).
- **Input:** one user message containing the image (as a base64 `image`
  content block) and the task description (as a `text` content block).
- **System prompt:** a concise instruction in English telling Claude that
  its job is to judge whether the image satisfies the task, and that it
  must respond using the provided structured output tool with the
  reasoning field written in Romanian.
- **Structured output:** defined via a `tool` with the verdict schema as
  its `input_schema`. The motor extracts the tool input from Claude's
  response and returns it as the verdict.


## Error handling

Keep it minimal but explicit:

- If the request body is missing `imageBase64` or `taskDescription` →
  return HTTP 400 with a clear error message.
- If the Claude API call fails (network error, auth error, rate limit) →
  return HTTP 502 with a generic error message; log the underlying
  exception server-side.
- If Claude's response cannot be parsed into the verdict schema → return
  HTTP 502 with an error indicating "invalid model response"; log the
  raw response server-side for debugging.
- The client displays any error as a plain message to the user. No retry
  logic in Phase 1.


## Dependencies

- **Python:** `anthropic` (new), already available: `firebase-functions`,
  `firebase-admin`.
- **JavaScript:** `expo-image-picker` (already in the stack). No new
  client dependencies required.


## Acceptance criteria

Phase 1 is complete when all of the following are true:

- Running the app on a real device, the user can tap the existing "start
  task" button and the camera opens after permission is granted.
- Taking a photo results in a call to the deployed `validate_visual_task`
  Cloud Function.
- For a clearly matching image (e.g., photo of a cardboard cup when the
  task describes "recycle a cardboard cup"), the verdict's `decision` is
  `approved`.
- For a clearly non-matching image (e.g., photo of an empty wall for the
  same task), the verdict's `decision` is `rejected`.
- For an ambiguous image, the verdict's `decision` is `uncertain` or
  comes back with a low confidence — either is acceptable in Phase 1.
- The `reasoning` field is in Romanian, readable, and references what
  Claude actually saw in the image.
- The Anthropic API key is stored exclusively as a Firebase secret; it
  does not appear in any client code, any committed config file, or any
  log output.
- `requirements.txt` is updated and the function deploys successfully to
  `us-central1`.


## Open questions

If anything in this spec is ambiguous or conflicts with the existing
codebase, list the questions here and stop before implementing. Do not
guess. Examples of things worth asking about:

- Exact placement of the new client service file if the `src/api/` folder
  uses a different casing convention than `VisualValidation/`.
- Whether the existing "start task" button is in a screen that already
  imports `expo-image-picker`, or whether this is the first use.
- Whether there is a project-wide HTTP client wrapper that new service
  files should use, rather than raw `fetch`.