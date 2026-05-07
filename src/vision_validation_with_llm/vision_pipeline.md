# Vision Validation Pipeline — Presentation Summary

## **Overview & Architecture**

**What it is:** A feature that validates visual task completion by analyzing user-submitted photos using Claude's vision API. Three-phase implementation strategy.

**Core Principle:** The LLM *reasons* against the task, not pure classification. Every verdict includes the image + task description sent together to Claude.

**Non-negotiable Rules:**
- Claude Vision (Anthropic) is the only AI provider
- API key stored exclusively in Firebase secrets (never in client)
- Structured output enforced (no free-form text responses)
- Reasoning returned in Romanian
- Integration with existing walking validation pipeline pattern

---

## **Phase 1 — The Motor** (MVP)

**Goal:** Minimum viable end-to-end flow — user submits photo, gets verdict immediately

**Architecture:** Fully synchronous HTTP call
- Cloud Function receives base64 image + task description
- Sends to Claude Haiku with vision capabilities
- Returns structured verdict

**Verdict Schema:**
```json
{
  "decision": "approved" | "rejected" | "uncertain",
  "confidence": 0.0 - 1.0,
  "reasoning": "Romanian explanation"
}
```

**Tech Stack:**
- Backend: Python Cloud Function + `anthropic` SDK
- Frontend: `expo-image-picker` for camera, base64 encoding
- Structured output via Claude's tool use mechanism

**Acceptance:** User taps button → camera opens → photo submitted → verdict displayed (tested on real device)

---

## **Phase 2 — Async Alignment**

**Goal:** Migrate from sync HTTP to async job-document pattern (matches walking validation pipeline)

**Key Changes:**
- New Firestore collection: `validation_jobs/` (unified for both walking + visual)
- Image moved from request body to Firebase Storage (solves request size, log bloat, retry cost)
- Client creates job document, waits via `onSnapshot` instead of HTTP response
- Firestore trigger processes the job asynchronously

**Job Document Shape:**
```json
{
  "type": "visual",
  "status": "pending | validated | rejected | error",
  "userId": "...",
  "imagePath": "Storage path (stripped after finalize)",
  "taskDescription": "...",
  "verdict": { decision, confidence, reasoning },
  "createdAt": "timestamp"
}
```

**Security Rules:**
- Users create jobs only for themselves (`userId == request.auth.uid`)
- Verdict fields writable only by backend trigger
- Storage images readable only by server code

---

## **Phase 3 — Generalization**

**Goal:** Support multiple visual task types via configuration, no code changes needed

**Key Concept:** Task types stored as Firestore documents (`visual_task_types/{taskTypeId}`)

**Task Type Configuration:**
```json
{
  "id": "recycle_cardboard_cup",
  "displayName": "Recycle a cardboard cup",
  "taskDescription": "Photo of recycled cardboard cup in bin",
  "promptContext": "Optional extra system prompt instructions",
  "minConfidence": 0.8,
  "active": true,
  "createdAt": "timestamp"
}
```

**Adding New Task Types:** Firestore document creation only — no deployment needed

---

## **Success Criteria (Full Feature)**

✓ User submits photo for any supported task type → verdict without manual intervention
✓ Verdict includes decision + confidence + plausible Romanian reasoning
✓ Consistency: same image twice = same decision
✓ Acceptable latency for mobile experience
✓ High accuracy for real-world rollout (team-defined threshold)
✓ Phase 3: new task types added via config, zero code changes

---

## **Out of Scope** (Intentional Defers)

- Fraud detection (EXIF, reverse-image, duplicates, GPS+image combined)
- Manual human review / moderation queue
- Long-term image storage as user asset
- Multi-image submissions
- Offline validation queuing
- Historical semantic search

---

## **Tech Stack Summary**

| Layer | Tech |
|-------|------|
| LLM | Claude Haiku (vision) + Anthropic Python SDK |
| Backend | Python Cloud Functions (Firebase) |
| Database | Firestore (job documents + config) |
| Storage | Firebase Storage (images) |
| Frontend | React Native + expo-image-picker |
| Real-time Updates | Firestore `onSnapshot` listener |
| Security | Firestore rules + Firebase Storage rules |

---

## **Presentation Hook**

"Three-phase approach: prove the core idea → make it scale like walking validation → unlock multi-task extensibility through configuration."
