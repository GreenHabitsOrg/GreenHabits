# Motion Validation — Gap Analysis

Cross-referencing the `firebase_cloud_architecture.md` blueprint against the actual codebase state.

---

## ✅ What Is Already Done

### Cloud Functions (Python)

| File | What It Does |
|---|---|
| `services/orchestrator_service.py` | Full validation logic — Haversine math, anti-cheat rules (speed < 12 km/h, steps/km > 600, distance > 50m), CO2 calc, points calc, rejection messages |
| `utils/geo_math.py` | `haversine_distance_km`, `calculate_average_speed_kmh`, `calculate_duration_hours`, `calculate_steps_per_km` — all implemented correctly |
| `database/firestore.py` | `upsert_user_impact` (updates user points + CO2 totals with Firestore Increment) and `create_trip_log` (saves the validated trip) — both implemented |
| `main.py` | Correctly exposes the `validate_walking_task_http` HTTP function and imports from `services/` |
| `requirements.txt` | `firebase-functions` and `firebase-admin` are listed |

### React Native (Client)

| File | What It Does |
|---|---|
| `api/Tasks/GetTasks.js` | Daily task fetching, `AsyncStorage` caching per day, old cache cleanup |
| `frontend/components/Tasks/TasksList.js` | Renders the list of daily tasks from `GetTasks` |
| `frontend/components/Tasks/TaskCard.js` | Renders each task card with a "Complete" button |

---

## ❌ What Is Missing or Not Implemented

### 1. Architecture Mismatch — "Durable" Pattern Not Applied

> [!IMPORTANT]
> The architecture plan specifies a **Firestore Trigger (Durable) pattern**, but the current cloud implementation is a **synchronous HTTP function** that does everything in one blocking call and returns the result immediately.
>
> According to the plan, the HTTP endpoint should:
> - Immediately create a `ValidationJob` document in Firestore with `status: "pending"`
> - Return a `jobID` to the phone (HTTP 202)
> - Let a **separate `on_document_created` background function** handle all the math
>
> Currently: The HTTP function calculates everything itself and returns the final answer synchronously. The `ValidationJob` / `on_document_created` pattern does not exist anywhere.

### 2. Cloud: Missing Directories & Files

| Missing | Why It's Needed |
|---|---|
| `pipelines/` directory is empty | According to the structure plan, motion logic should live here, not in `services/` |
| `core/` directory is empty | Should contain at minimum init/config helpers |
| No `on_document_created` background trigger function | This is the entire "durable" working function that the architecture requires |
| No `ValidationJob` Firestore collection | The document that the phone listens to in real-time does not exist |
| No `tests/` files | The `tests/` directory exists but is completely empty |

### 3. Cloud: Privacy Rule Violation

> [!WARNING]
> The architecture plan states clearly: **"The actual GPS route is NEVER saved in the database."**
>
> However, `create_trip_log` in `database/firestore.py` currently writes both `startLoc` and `stopLoc` (latitude, longitude, timestamp) directly into the `trip_logs` collection in Firestore. This directly violates the CSRD/privacy-first rule.
>
> Only the **aggregated results** (distance, speed, duration, CO2, points) should be persisted — never the raw coordinates.

### 4. Cloud: Payload Schema Mismatch

The architecture plan defines the payload as:
```json
{
  "startArray": [{ "latitude": ..., "longitude": ..., "timestamp": ... }],
  "stopArray":  [{ "latitude": ..., "longitude": ..., "timestamp": ... }],
  "stepCount": 3200
}
```
The current `orchestrator_service.py` accepts only a single `startLoc` and `stopLoc` object (one point each), not arrays of GPS points. This means the Haversine is calculated between just two endpoints, not traversing the full route's waypoints. This is a significant accuracy gap for longer, non-linear walks.

### 5. Cloud: `isMocked` Flag Has No Real Origin

The service expects an `isMocked: bool` field from the client payload. There is no client-side code that generates or sets this flag. It will always be missing or need to be added to the mobile submission payload.

### 6. Cloud: `companyId` Field Not Reflected in the Plan

`orchestrator_service.py` requires `companyId` in the payload and uses it to write into the `companies/{companyId}/users/{userId}` Firestore path. The architecture plan does not mention this at all. This may be correct for your B2B use case, but it needs to be confirmed and documented.

---

### 7. React Native: No GPS/Sensor Tracking UI

> [!CAUTION]
> This is the largest missing piece on the client side. The entire data collection side does not exist yet.

The architecture plan defines a clear client-side workflow:

| Required Client Feature | Current State |
|---|---|
| `expo-location` permission request before START | ❌ Not implemented |
| `expo-sensors` / Pedometer permission check (`Pedometer.isAvailableAsync()`) | ❌ Not implemented |
| START button that begins GPS + step tracking | ❌ Not implemented |
| Continuous GPS array collection while task is running | ❌ Not implemented |
| Step count accumulation via `expo-sensors` Pedometer | ❌ Not implemented |
| STOP button that ends tracking and triggers submission | ❌ Not implemented |
| Mid-task permission revocation check (every 60s interval) | ❌ Not implemented |
| `AsyncStorage` offline queue for GPS data when no internet | ❌ Not implemented |
| POST to Cloud Function with the GPS arrays + step count | ❌ Not implemented |
| `onSnapshot` listener to wait for `ValidationJob` result | ❌ Not implemented |
| Success/fail UI screen showing points + CO2 saved | ❌ Not implemented |

Currently, `TaskCard.js` has a "Complete" button (`handleValidate`) that directly calls `statsService.logTaskCompletion` and `userService.updateUserPoints` — **bypassing the entire cloud validation pipeline**. Points are awarded locally with no server-side verification.

---

## Summary: What to Build Next

```mermaid
flowchart TD
    A["Fix GPS payload → Use full arrays\nnot single start/stop points"] --> B
    B["Fix privacy → Remove startLoc/stopLoc\nfrom trip_logs Firestore write"] --> C
    C["Add ValidationJob document\ncreation in the HTTP router\n(status: pending, return jobID)"] --> D
    D["Create on_document_created\nbackground function\nfor Durable trigger pattern"] --> E
    E["Build React Native GPS tracker:\npermissions → START → collect arrays\n→ STOP → POST → onSnapshot"] --> F
    F["Replace TaskCard 'Complete' button\nwith motion task UI flow"] --> G
    G["Add offline AsyncStorage\nqueue for GPS data"] --> H
    H["Add tests/\nfor geo_math.py and orchestrator"]
```
