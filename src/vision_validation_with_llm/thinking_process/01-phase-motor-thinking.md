# Phase 1 — The Motor: Thinking Process

This document captures the **why** behind every design choice in Phase 1.
The phase spec (`01-phase-motor.md`) tells you *what* to build; this file
tells you *why those choices are right*, so the principles transfer to
other projects you build later.

Read this alongside the implementation files:
- `src/firebase_config/functions/services/visual_validation_service.py`
- `src/firebase_config/functions/main.py`
- `src/api/VisualValidation/visualValidationService.js`
- `src/frontend/components/Tasks/TaskCard.js` (vision branch)


## 1. The "Motor" mindset: build the dumbest thing that works end-to-end

The temptation when you start an LLM feature is to design the full system
first — queues, retries, telemetry, multiple models, fallback strategies.
Don't. The phase doc explicitly forbids it, and there's a reason worth
internalising.

**The principle.** When you're integrating a new external system (an LLM,
a payment gateway, a third-party API), the highest-risk unknown is "does
the round trip even work the way I think it does?" Until you've sent a
real request and parsed a real response, every architectural decision
above that layer is built on assumptions. Your goal in Phase 1 is to kill
the unknown, not to optimise the system.

**How it shows up here.**
- One Cloud Function. One synchronous HTTP call. One task type.
- No Firestore. No `onSnapshot`. No retry logic. No image storage.
- The verdict is returned in the HTTP response body and shown in a basic
  Alert. Polished UI is Phase 3+ work.

**Portable lesson.** Whenever you add a new external integration, ask:
"What is the smallest possible code path that exercises this thing in
production-like conditions?" Build that first, even if it's ugly. The
ugliness is the point — it forces you to discover the real surface area
before you commit to architecture around it.


## 2. Why synchronous now, async later (and not the other way around)

The repo already has a beautiful async pipeline for motion validation:
client posts → Firestore document created → trigger fires → worker writes
result back → client's `onSnapshot` receives it. We *deliberately* don't
use it in Phase 1.

**The principle.** Async architectures are a debugging multiplier. When
something goes wrong in an async flow, you have to figure out *which* of
the four hops failed: client → ingest → trigger → worker. When something
goes wrong in a sync flow, you read the stack trace.

**How it shows up here.**
- Phase 1's `validate_visual_task` is a plain `https_fn.on_request`
  function. The whole conversation with Claude happens in-process, in
  the request handler.
- We accept the latency cost (a 2–5 second LLM call blocks the HTTP
  response) because in Phase 1 we don't care about UX polish. We care
  about whether the prompt produces sensible verdicts.
- Phase 2 will migrate this exact same `validate_image()` function onto
  the existing Firestore rails. The function's signature won't change —
  only its caller.

**Portable lesson.** Build the synchronous version first to validate the
business logic. Migrate to async only once the logic is right and you
have a concrete latency or scaling reason to do so. "It feels more
production-y" is not a reason.


## 3. Structured output is non-negotiable (and forced, not requested)

Of every principle in this document, this is the one you should write on
a sticky note above your monitor.

**The principle.** Free-form text from an LLM is unparseable in
production. It will look fine for the first 100 calls, then on call 101
the model will add a polite preamble ("Sure! Here's the JSON: ...") and
your `json.loads` will throw. The fix is not better parsing — it's making
free-form impossible.

**How it shows up here.** We use Claude's tool-use mechanism with two
critical pieces:

1. **Define a tool** named `record_verdict` with an `input_schema` that
   matches the verdict shape exactly:
   ```python
   {
     "decision":   {"type": "string", "enum": ["approved", "rejected", "uncertain"]},
     "confidence": {"type": "number", "minimum": 0.0, "maximum": 1.0},
     "reasoning":  {"type": "string", "description": "Romanian-language explanation"},
   }
   ```
2. **Force** Claude to call exactly that tool by passing
   `tool_choice={"type": "tool", "name": "record_verdict"}`. This is the
   key bit — without it, Claude *might* call the tool, but is also free
   to write prose. With it, the API contract guarantees a `tool_use`
   block in the response.

The motor extracts `tool_use.input` and returns it as the verdict. If no
`tool_use` block is present (e.g., Claude refuses), we raise an error and
return HTTP 502. We *never* fall back to parsing prose.

**Portable lesson.** When you need a structured response from any LLM:
- Define the schema (JSON Schema, Pydantic, Zod — your call).
- Force the model to use that schema (`tool_choice` for Anthropic;
  `response_format=json_schema` for OpenAI; constrained decoding via
  `outlines` or `instructor` for local models).
- Treat any deviation from the schema as a hard failure. No best-effort
  recovery, no regex fallbacks.

This single discipline eliminates ~80% of "the LLM is flaky" complaints
in production systems.


## 4. The model is a reasoner, not a classifier

There's a tempting alternative architecture for this feature: train a
small image classifier ("is this a recycled cardboard cup? yes/no") and
skip the LLM entirely. The overview doc forbids this, and the reasoning
is a useful general principle.

**The principle.** LLMs are uniquely suited to *judgment under
contextual rules expressed in natural language*. A classifier needs
labelled training data and re-training every time the task changes. An
LLM needs a sentence describing the task. For products like ours where
the task description itself is dynamic ("recycle a cardboard cup", "use a
reusable bag", "plant a seedling"), the LLM is not just convenient — it's
the only architecture that scales with new task types without engineering
work per task.

**How it shows up here.**
- The user message contains *both* the image *and* the task description.
- The system prompt frames Claude's role as a judge, not a labeller:
  "Decide whether the image satisfies the described task."
- Phase 3 will exploit this directly: adding a new visual task type means
  adding a config entry, not a code change.

**Portable lesson.** Before reaching for ML, ask: "Can I express the
decision rule as a sentence?" If yes, an LLM with structured output is
almost always the right tool. If you find yourself writing many specific
heuristics, you're probably solving a problem the LLM already solves.


## 5. The system prompt is a contract, not a personality

Beginners write system prompts like this:
> You are a friendly and helpful assistant who helps validate eco-friendly
> habits. You should be encouraging and kind, and you should...

That's noise. The model already knows how to be helpful. The system
prompt should declare the **role** and the **output contract** in the
fewest possible words.

**How it shows up here.** Our system prompt is roughly:
> You validate whether a photo satisfies a described task. You always
> respond by calling the `record_verdict` tool. The `reasoning` field
> must be written in Romanian.

That's it. Three sentences. No personality, no examples, no chain-of-thought
preamble. The structure comes from the tool schema; the language constraint
comes from one explicit sentence.

**Portable lesson.**
- System prompts in English even when the output is in another language.
  Mixing instruction language with output language adds confusion.
- Each sentence in a system prompt should change behaviour. If you can
  delete a sentence and the output stays the same, delete it.
- Don't repeat what the schema already enforces. The schema says
  `decision` must be `approved | rejected | uncertain`; don't also write
  "make sure to pick one of approved, rejected, or uncertain".


## 6. Confidence is a self-report, not ground truth

The verdict has a `confidence` field. It would be tempting to use it as a
gating threshold ("auto-approve if confidence > 0.9").

**The principle.** Self-reported confidence from any LLM is a *signal*,
not a measurement. Models can be confidently wrong, and the calibration
between "confidence: 0.9" and "actually correct 90% of the time" is rarely
1:1. Treat confidence as an input to a downstream decision policy, not as
truth.

**How it shows up here.**
- Phase 1 stores and returns confidence but doesn't act on it. The
  decision field alone determines outcome.
- Phase 3 may layer thresholds on top, but only after empirical testing on
  a real sample of images establishes how well-calibrated the model is for
  this task.

**Portable lesson.** Always include a confidence-style signal in
structured outputs (it's free), but never branch on it without empirical
calibration first.


## 7. The API key never crosses the client boundary — and this is why

Mobile apps are public artifacts. Anyone can pull the APK or IPA off a
device and unzip it. Any string baked into the client bundle — including
"environment variables" loaded via `react-native-dotenv` — is readable.

**The principle.** Treat the client as untrusted. Secrets live exclusively
in your server, accessed via a server-side secret manager.

**How it shows up here.**
- The `ANTHROPIC_API_KEY` is set via `firebase functions:secrets:set
  ANTHROPIC_API_KEY` and declared on the function decorator with
  `secrets=[ANTHROPIC_API_KEY]`. Firebase makes it available as an
  environment variable only inside the function process at runtime.
- The mobile client never sees the key. It calls *our* Cloud Function;
  our Cloud Function calls Anthropic.
- The client `.env` file holds only the Cloud Function URL, the Firebase
  project ID, and other safe-to-expose identifiers.

**Portable lesson.**
- Mobile and web clients never call third-party paid APIs directly. Always
  proxy through your own backend.
- A leaked API key on a paid service costs real money fast. Anthropic
  charges per token; an attacker can run up thousands of dollars in a
  weekend. Treat the secrets boundary like the security boundary it is.
- For Firebase specifically: `firebase functions:secrets:set` →
  `secrets=[X]` decorator → `os.environ["X"]` at runtime is the canonical
  pattern. Memorise it.


## 8. Mirror existing patterns before introducing new ones

The repo already has a service-layer convention: a thin `main.py` with
decorators, business logic in `services/<name>_service.py`, lazy
singletons for clients (`_get_db()` in `ingest_service.py:36-45`). The
client side has `src/api/<Domain>/<domain>Service.js` exporting a flat
object with async methods.

**The principle.** Consistency is a teaching mechanism. When the next
contributor (including future-you) reads the code, they should be able to
predict where things live. Every new pattern you introduce is a tax
they'll pay for years.

**How it shows up here.**
- `visual_validation_service.py` mirrors `ingest_service.py` exactly:
  module docstring at top, lazy client singleton, helper functions with
  `_` prefix for private, single public function for the entry point.
- `visualValidationService.js` mirrors `motionTaskSubmissionService.js`:
  same error factory pattern (`createSubmitError`), same env-loading
  shape, same `fetch`-based HTTP (not axios — the project uses raw
  `fetch`).
- Even the verdict's flat-object shape mirrors how
  `motionValidationService` returns `{status, jobId, raw}`.

**Portable lesson.** Read the codebase for 30 minutes before writing the
first line. Find the closest analogous feature. Match its style — naming,
file layout, error shapes, dependency choices — unless you have a concrete
reason to deviate. "It's how I usually do it" isn't a concrete reason.


## 9. Fail loudly server-side, fail safely client-side

When a parse failure happens (Claude returned something we can't extract),
we have two audiences with opposite needs:

- **Developer (you, debugging at 2am).** Needs the raw response, the
  request ID, the input image's hash, the prompt that was sent. The more
  the better.
- **End user (on a phone in a coffee shop).** Needs a short, polite,
  actionable error message. Anything more is a security and UX leak.

**How it shows up here.**
- The service module logs the raw Claude response and the exception via
  `logger.exception(...)` — these go to Cloud Functions logs, not to the
  user.
- The HTTP handler returns `{"status": "error", "reason": "Could not
  validate image. Please try again."}` with status 502. No internal
  details, no stack traces, no model output snippets.
- The client surfaces only `error.userMessage` to the user.

**Portable lesson.** Every error path needs two messages: the *internal*
one (verbose, structured, logged) and the *external* one (short, generic,
returned). Never let internal error details escape across a trust
boundary, even by accident.


## 10. The dependency you don't add is the dependency you don't have to maintain

`expo-image-picker` already gives us `result.assets[0].base64` when we
pass `{ base64: true }`. We *could* add `expo-file-system` and read the
file separately. We don't.

**The principle.** Every dependency you add has a maintenance tail:
version bumps, peer-dep conflicts, security advisories, build size,
native-module compat. Pull in dependencies only when the alternative is
significantly worse, not when they're convenient.

**How it shows up here.**
- No new client dependencies — `expo-image-picker` is already installed
  and does everything we need.
- One new server dependency (`anthropic`) because there's no reasonable
  alternative; calling the Anthropic REST API by hand would be reinventing
  pagination, retries, and type definitions.

**Portable lesson.** Before `npm install` or `pip install`, ask: "Could I
do this in 20 lines of straightforward code?" If yes, write the 20 lines.
If no, take the dep — but only the *one* dep, not the kitchen-sink
framework that bundles it.


## 11. Cost and latency awareness — the part nobody mentions until the bill arrives

Vision LLM calls are *expensive* and *slow* relative to other operations
in the app. A few specifics worth knowing:

- **Image size dominates cost.** Anthropic prices vision per ~tile of the
  image. A 4000×3000 phone photo gets billed for many tiles; a 1000×750
  photo for a fraction. We pass `quality: 0.7` to the camera launcher and
  rely on the device to produce a reasonable JPEG.
- **Model choice matters.** We use `claude-haiku-4-5`, the fastest and
  cheapest Claude model with vision. Haiku handles "does this image match
  this description?" extremely well. Sonnet would be ~5× the cost for
  marginal accuracy gain on a task this concrete.
- **Network round-trip is real.** Mobile data on a slow connection can add
  several seconds just to upload a base64-encoded image. Phase 2 will
  migrate to upload-then-reference (Firebase Storage URL passed to
  Anthropic instead of base64), which is faster on the wire and cheaper.

**Portable lesson.**
- Pick the smallest model that passes your accuracy bar. Always.
- Image inputs: compress before send. The model can't tell the difference
  between a 4MP photo and a 1MP photo on a "is this a cup" task.
- Watch your token bill in the first week of any new LLM feature. The
  surprises are always larger than expected.


## 12. The acceptance criteria are the test plan

The phase doc lists six concrete acceptance criteria. Treat them as the
test plan, not as a wishlist.

**How it shows up here.**
1. Real device, button tap, camera opens — end-to-end manual smoke test.
2. Clearly matching photo → `approved`. Test with: cardboard cup photo
   for "recycle a cardboard cup" task.
3. Clearly non-matching photo → `rejected`. Test with: empty wall photo
   for the same task.
4. Ambiguous photo → `uncertain` *or* low confidence. Test with: a half-
   visible cup behind a plant.
5. Reasoning is in Romanian, plausible, references real image content.
6. Secret only lives in Firebase, not in the bundle. Verify with
   `grep -r ANTHROPIC src/` from project root — should return zero hits in
   client code.

**Portable lesson.** A spec that lists "the feature is done when X, Y, Z
are observable" is gold. Run those checks at the end. If you can't run a
check, the spec was incomplete and you should fix the spec, not the code.


## What to take into Phase 2

When we start Phase 2 (`02-phase-async.md`), the same principles apply,
but two new ones become relevant:

- **The motor's signature shouldn't change.** `validate_image()` is the
  unit of business logic. Phase 2 only changes who calls it (a Firestore
  trigger instead of an HTTP handler). If you find yourself rewriting the
  motor in Phase 2, something's wrong.
- **The Firestore document is the protocol.** Once you go async, the doc
  schema (`status`, `verdict`, `error`) becomes a contract between three
  components: the client, the trigger, and the worker. Document it
  carefully, because you can't refactor it without coordinated migration.

We'll write `02-phase-async-thinking.md` when we get there.
