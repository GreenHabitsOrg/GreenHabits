# GreenHabits Web Dashboard Overhaul Plan

## Objective
Create a role-segmented web dashboard in `GreenHabitsWeb` for:
- `user`: personal sustainability dashboard only
- `employee`: personal dashboard + workplace dashboard (collapsible section in left sidebar)
- `business`: workplace dashboard only (enterprise/organization view)

The implementation must **not disturb the mobile app** in the root `src` app.

---

## Scope (Web Only)

### Frontend Scope
1. Dashboard role segmentation
   - User dashboard: current personal dashboard content, but remove cost-saving metric emphasis.
   - Employee dashboard: personal view + workplace view under a collapsible sidebar group.
   - Business dashboard: ESG-focused workspace dashboard.

2. Reports redesign
   - User: sustainability report from existing task data, export as PDF.
   - Business: ESG-style report (period-based or lifetime), includes:
     - dashboard summary
     - employee task completion summary (can be anonymized)
     - PDF export.

3. Goals page
   - User personal goals by category and time window.
   - Workplace goals for employee/business by category and period.

4. Settings update
   - Keep existing settings behavior.
   - Add employee anonymity preference for workplace reporting/leaderboards.

5. Sidebar/navigation
   - Add role-aware sections.
   - Employee gets two groups: Personal + Workplace (Workplace collapsible).
   - Business sees workplace links only.

### Mock Data Requirement (Current Build Phase)
- Frontend will use fake/sample ESG and workplace data to build UI quickly.
- Existing real personal data flow can remain for user stats where already implemented.

---

## Target Web Information Architecture

### Personal area
- `/dashboard`
- `/dashboard/reports`
- `/dashboard/goals`
- `/dashboard/settings`

### Workplace area
- `/dashboard/workplace`
- `/dashboard/workplace/reports`
- `/dashboard/workplace/goals`

---

## ESG Dashboard Requirements (Business + Workplace View)

1. Metric Card: Total Carbon Footprint (tCO2e)
2. Scope emissions trend (Scope 1, Scope 2, Scope 3) month-over-month
3. Renewable Energy % (circular gauge/progress)
4. ESG components:
   - GHG emissions (Scope 1/2/3)
   - Energy consumption (renewable/fossil + efficiency)
   - Waste management (generated/recycled/hazardous)
   - Water usage (consumed/recycled/water-stressed impact)
   - Biodiversity impact
5. Overall ESG Score with trend indicator
6. Net-Zero Progress Tracker (current vs target)
7. Key Alerts / Action Items panel

---

## Firebase + Backend Plan (Mobile-Safe)

### Non-disruption principles
1. Do not rename or break existing mobile collections and fields.
2. Additive-only schema changes for web workplace/ESG features.
3. Keep mobile role behavior unchanged:
   - users: full mobile access
   - employees: mobile parity, workplace functions web-only
   - enterprise/business: web dashboard focus

### Additive Firestore model (planned)
- `businesses/{businessId}/esgMetrics/{periodId}`
- `businesses/{businessId}/resourceMetrics/{periodId}`
- `businesses/{businessId}/alerts/{alertId}`
- `businesses/{businessId}/targets/netZero`
- `businesses/{businessId}/workplaceGoals/{goalId}`
- `users/{uid}/settings/privacy` (employee anonymity preference)

### Backend/API responsibilities (planned)
1. PDF generation endpoints (user sustainability + business ESG)
2. Aggregation endpoints for workplace rollups (period/lifetime)
3. Privileged operations behind trusted backend or Cloud Functions

### Firestore rules updates (planned)
1. Business admin only: organization-level writes
2. Employee read/write access limited to membership scope
3. Respect anonymity setting in workplace displays/exports
4. Preserve mobile-required access paths

---

## Implementation Phases

### Phase 1 (Now): Frontend role UX with sample data
1. Role-aware sidebar with collapsible workplace group.
2. Role-specific dashboard rendering:
   - personal dashboard
   - workplace ESG dashboard
3. Reports pages updated to PDF export UI and sample ESG summaries.
4. Goals pages for personal/workplace.
5. Settings adds employee anonymity toggle.

### Phase 2: Real data wiring
1. Replace mock workplace ESG datasets with Firestore-backed queries.
2. Add period filtering and trend aggregation from backend.
3. Sync anonymity preference to Firestore.

### Phase 3: Production reporting
1. Add server-generated polished PDFs for user and business reports.
2. Add tests for role access, privacy behavior, and report payloads.
3. Finalize security rules + regression tests.

---

## Acceptance Criteria
1. Web dashboard is clearly segmented by role.
2. Employee can access both personal and workplace features.
3. Business sees workplace ESG experience only.
4. Reports support PDF export flow (no CSV-first UX).
5. Goals and settings include required role behavior.
6. Mobile app behavior remains unchanged.