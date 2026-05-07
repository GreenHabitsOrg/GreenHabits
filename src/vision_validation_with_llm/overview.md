## Scope of this document

This file describes the complete vision for the Visual Validation feature.
It defines **what** the feature is, **why** it exists, and the **rules** that
apply across all phases of its development.

It does not prescribe implementation details. File paths, function signatures,
data schemas, dependency versions, and step-by-step build instructions belong
in the phase files (`01-phase-motor.md`, `02-phase-async.md`,
`03-phase-generalize.md`).

When this overview and a phase file appear to conflict, the overview wins on
matters of **intent and principle**; the phase file wins on matters of
**technical detail**. If a true conflict exists, stop and ask the human
before proceeding.


## Phasing strategy

The feature will be built in three phases. Each phase has its own specification
file and must be completed and reviewed before the next begins.

- **Phase 1 — The Motor** (`01-phase-motor.md`)
  Build the minimum viable path: receive an image, send it to Claude's vision
  API together with a task description, receive a structured verdict, return
  it. No job queue, no frontend integration beyond what is needed to test the
  call, no support for multiple task types. One task type, one prompt, one
  verdict shape. The goal is to prove the core mechanic works end to end.

- **Phase 2 — Async Alignment** (`02-phase-async.md`)
  Migrate the motor from a synchronous HTTP call to the asynchronous pattern
  already used by the walking validation pipeline: client writes a job
  document, a Firestore trigger picks it up, the verdict is written back to
  the same document, and the client listens via `onSnapshot`. This phase
  changes *how* the motor is invoked, not *what* it does.

- **Phase 3 — Generalization** (`03-phase-generalize.md`)
  Extend the motor to support multiple visual task types through configuration
  rather than code duplication. Each task type provides its own description,
  validation criteria, and verdict thresholds, but reuses the same underlying
  engine.

Later enhancements (fraud detection, GPS + image combined validation, human
review workflows) are explicitly deferred and are not part of this spec.


## Non-negotiable principles

These rules apply to every phase. They are not suggestions.

- **Claude Vision is the AI provider.** The feature uses Anthropic's Claude
  API with vision capabilities, called from the Python Cloud Functions
  backend via the official `anthropic` Python SDK. No other vision or LLM
  provider is introduced without explicit approval.

- **The LLM reasons, it does not classify.** The prompt sent to Claude must
  include both the image and the task description, and must ask Claude to
  judge whether the image satisfies the task. Replacing this with a pure
  classification approach defeats the purpose of the feature.

- **The verdict is always structured.** Claude's response must be parsed into
  a well-defined object (decision, confidence, reasoning). Free-form text
  responses are not acceptable output. Structured output is enforced via
  Claude's tool use / structured output mechanism.

- **Reasoning is written in Romanian.** The `reasoning` field of the verdict
  must be in Romanian for Phase 1. Other fields (decision, confidence) are
  language-neutral values.

- **Secrets never ship in the client bundle.** The Anthropic API key lives
  exclusively in Firebase Cloud Functions secrets. The mobile client never
  sees it and never calls the Anthropic API directly.

- **Extend, don't replace.** The feature must integrate with the existing
  task and validation systems, follow the existing service-layer pattern
  (`src/api/<Domain>/` on the client, `services/` on the backend), and
  mirror the shape of the walking validation pipeline wherever applicable.

- **Firestore security rules are part of the feature.** Any new collection
  or write path introduced by this feature requires corresponding security
  rules. A phase is not complete until its rules are updated.


## Out of scope

The following are intentionally excluded from this feature, across all three
phases. If any of these become necessary later, they require their own spec.

- **Fraud detection beyond the LLM's own judgment.** No EXIF analysis, no
  reverse-image lookups, no duplicate-submission detection, no timestamp
  verification.
- **Combined GPS + image validation.** Location-aware validation (e.g.,
  "you must be at a recycling center to submit this photo") is a separate
  future feature that may build on top of this motor, but is not part of it.
- **Manual human review.** There is no moderator interface, no review queue,
  no appeal flow. "Uncertain" verdicts are handled by the task layer, not
  this feature.
- **Image storage beyond the validation lifetime.** Images are not retained
  as a long-term user asset, gallery, or history. Retention rules are
  defined per phase.
- **Historical validation search.** No semantic search, no vector database,
  no "find all my past recycling validations" feature.
- **Offline validation.** The motor requires a live connection to the
  backend and to Claude's API. Offline queueing of pending validations is
  a client-side concern handled elsewhere if needed.
- **Multi-image submissions.** Phase 1 through 3 assume one image per
  validation request. Multi-image support is a future extension.


## Success criteria

The feature is successful when all of the following are true:

- A user can submit a photo for a supported task type and receive a verdict
  from the backend without any manual intervention.
- The verdict includes a decision, a confidence value, and a reasoning
  string in Romanian that a human reader would find plausible and relevant
  to the submitted image.
- The motor's output is consistent enough that the same image submitted
  twice produces the same decision.
- Latency is acceptable for a mobile user experience. An exact threshold is
  not set for Phase 1 and will be established during testing.
- Accuracy is high enough that the team is comfortable rolling the feature
  out to real users for at least one task type. "High enough" will be
  defined empirically during Phase 1 testing on a representative sample of
  real and adversarial images.
- Adding a new visual task type in Phase 3 does not require changes to the
  motor's core code — only configuration.


## Glossary

Terms used throughout this spec and the phase files. Claude Code and any
future contributor should use these terms consistently.

- **Motor** — the core backend function that takes an image and a task
  description as input and returns a structured verdict. It is the engine
  of the feature; everything else is plumbing around it.
- **Verdict** — the structured object returned by the motor, containing at
  minimum a `decision`, a `confidence`, and a `reasoning` string.
- **Decision** — one of `approved`, `rejected`, or `uncertain`. The specific
  enum values are finalized in `01-phase-motor.md`.
- **Visual task** — any task in GreenHabits whose completion is verified by
  submitting a photo. Not every task is a visual task.
- **Task description** — the human-readable text describing what the user
  was asked to do. This is passed to the LLM together with the image and
  is the basis against which the image is judged.
- **Validation job** — in Phase 2 and beyond, a Firestore document that
  represents a pending or completed validation request, following the same
  pattern as `validation_jobs/` for walking validation.
- **Structured output** — Claude's mechanism for guaranteeing that the
  response conforms to a predefined schema, used here to force the verdict
  shape.
- **Walking validation pipeline** — the existing GPS + pedometer validation
  flow in `src/firebase_config/functions/` that serves as the architectural
  reference for this feature's async pattern.