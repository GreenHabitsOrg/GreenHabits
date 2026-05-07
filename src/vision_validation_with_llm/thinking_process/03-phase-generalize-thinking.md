# Phase 3 — Generalization: Thinking Process

This document captures the **why** behind every design choice in Phase 3. 
The objective of this phase was to generalize the visual validation engine by moving task definitions out of hardcoded configurations into a data-driven approach managed via Firestore.

Read this alongside the implemented files:
- `src/firebase_config/functions/database/firestore.py`
- `src/firebase_config/functions/services/visual_orchestrator.py`
- `src/firebase_config/functions/services/visual_validation_service.py`
- `src/api/VisualValidation/visualValidationService.js`


## 1. Data-Driven Over Hardcoded Logic

The temptation when building a feature is to just pass a description from the frontend directly to the model. That worked for Phase 1 and 2 to prove out the mechanics. But in production, you might have hundreds of different tasks (e.g., "Recycle a cup", "Plant a tree", "Use a reusable bag").

**The principle:** Hardcoding prompts tightly couples the release cycle of the app (frontend) and backend functions with the content team's operations. By decoupling the logic into Firestore (`visual_task_types`), the product team can tweak the model's instructions, accuracy criteria, or completely add new task types without ever requiring an app update or a server deployment.

**How it shows up here:**
- The prompt is built by combining a generic `taskDescription` with specific operational constraints (`promptContext`) defined remotely.
- The `visual_task_types/{taskTypeId}` document serves as the single source of truth.

**Portable lesson:** Build for extensibility only when the core loop is proven. Decouple business rules from code when those rules are expected to change frequently or be managed by non-engineers.


## 2. Maintain Strict Backward Compatibility

Mobile apps are notorious for sticky users. When you push an update, a significant portion of users will remain on older versions for weeks or months. 

**The principle:** If we simply flipped the switch to require `taskTypeId` at the ingestion layer, old versions of the app sending just `taskDescription` would suddenly break, ruining user trust. A well-designed backend upgrade path ensures the old API contract remains functional until telemetry proves it's safe to deprecate.

**How it shows up here:**
- The `visualValidationService` on the frontend was modified to pass the new `taskTypeId` property, but optionally keeps `taskDescription` available as fallback.
- In `visual_orchestrator.py`, we implemented a fallback policy: attempt to load config via `task_type_id`. If omitted, default to the Phase 2 behavior.


## 3. Atomic Orchestration vs. Ingestion Fetching

We had a choice: fetch the task properties at the HTTP Ingestion layer (Phase 2's `ingest_visual_task`), or fetch it later down the line inside the async worker (the Firestore trigger `on_visual_validation_job_created`).

**The principle:** Do the heavy lifting and data hydration exactly where it's needed, right before the work is done. 

**How it shows up here:**
- We keep the HTTP ingest endpoint extremely lightweight. It just writes a `pending` job and returns 202 immediately. 
- The configuration fetch (`get_visual_task_type`) happens via the async worker *after* checking and claiming the job document atomically. 
- This guarantees two things: (1) HTTP latency remains ultra-low for the user, and (2) if the admin alters a task description in Firestore right before the visual motor starts its job, the motor uses the most up-to-date configuration.


## 4. Keep the Motor Dumb and Stateless

We needed to provide the AI motor with better, richer data fetched from Firestore. The easiest way might have been to pass `taskTypeId` straight to the Phase 1 motor (`validate_image`) and let it query the database.

**The principle:** Protect your pure core logic from side effects. The phase 1 motor's only job is: `(Base64 Image + String Prompt) -> Structured Verdict`. It shouldn't know about databases, authentication, or task types.

**How it shows up here:**
- We didn't change the signature of the core `validate_image` motor.
- Instead, we wrapped it with a new orchestration-level helper (`validate_image_with_config`) located in the same module. This helper templates the Firestore configuration (`taskDescription` + `promptContext`) into a clean prompt string and delegates to the pure, side-effect-free motor.

**Portable lesson:** When extending an existing pure function (or one that acts like it), prefer wrapping or composing over modifying its interior logic. This retains the simplicity of unit testing the core function without writing database mocks.
