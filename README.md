# Development of the product has been stopped.

# GreenHabits Mobile

> Track eco-friendly tasks, earn points, compete with friends, and redeem rewards — built with Expo + Firebase.

GreenHabits is a B2C React Native app that lets users log sustainable habits, validate motion-based tasks through a cloud pipeline, view personal stats, and connect with a social leaderboard. It shares the same Firebase backend as the web dashboard.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Install & Run](#install--run)
- [Testing](#testing)
- [Motion Validation Pipeline](#motion-validation-pipeline)
- [AI-Assisted Development](#ai-assisted-development)
  - [⚠️ CLAUDE.md — Keep It Updated](#️-claudemd--keep-it-updated)
  - [Hooks — Automatic Code Quality](#hooks--automatic-code-quality)
  - [Skills — Domain Knowledge on Demand](#skills--domain-knowledge-on-demand)
  - [Agents — Specialist Sub-Agents](#agents--specialist-sub-agents)
  - [Tutorial: Your First Agentic Task](#tutorial-your-first-agentic-task)
  - [Guidelines & Rules](#guidelines--rules)
- [Contributing](#contributing)

---

## Tech Stack

| Area | Technology |
|------|------------|
| App Runtime | Expo SDK 54 |
| UI Framework | React Native 0.81.5 |
| Styling | NativeWind 2.x (Tailwind for RN) |
| Language | JavaScript / TypeScript |
| Navigation | React Navigation 7.x + PagerView |
| Backend | Firebase Auth + Firestore + Cloud Functions (Python) |
| Local Persistence | AsyncStorage |
| Testing | Jest 29 |
| CI Hooks | Prettier, ESLint, tsc, npm audit |

---

## Project Structure

```
GreenHabits/
├── App.js                        # Entry point — mounts providers & registers bg task
├── src/
│   ├── api/                      # Domain services (no UI)
│   │   ├── Auth/
│   │   ├── Tasks/                # Motion validation pipeline
│   │   ├── VisualValidation/     # Photo-based task validation
│   │   ├── Recycling/
│   │   ├── Notifications/        # Push registration + reminders
│   │   ├── Stats/
│   │   ├── User/
│   │   ├── Friends/
│   │   ├── Redeem/
│   │   └── Quotes/
│   ├── context/                  # AuthContext + StatsContext
│   ├── firebase_config/          # firebase.js (auth + db) + functions/ (Python Cloud Functions)
│   └── frontend/
│       ├── navigation/           # SwipeableNavigator (PagerView, 5 pages)
│       ├── page/                 # Full-screen page components
│       └── components/           # Feature-grouped UI components
├── .agents/skills/               # 42 installed Claude Code skills
├── .claude/settings.json         # Hooks configuration
├── CLAUDE.md                     # Claude Code operational manual ← SEE BELOW
└── skills-lock.json              # Pinned skill hashes (wshobson/agents)
```

---

## Prerequisites

- Node.js 18+
- npm 9+
- Expo CLI via `npx expo`
- A Firebase project with Auth + Firestore enabled
- Claude Code CLI (`npm i -g @anthropic-ai/claude-code`) — required to use the agentic dev tooling

---

## Environment Configuration

Copy `.env.example` to `.env` and fill in all values:

```env
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
MOTION_VALIDATION_FUNCTION_URL=
VISUAL_INGEST_FUNCTION_URL=
VISUAL_VALIDATION_FUNCTION_URL=   # optional
GOOGLE_WEB_CLIENT_ID=
```

Values are imported via `react-native-dotenv` using `import { VAR } from '@env'`. Never commit `.env`.

---

## Install & Run

```bash
npm install
npx expo start          # Interactive launcher
npx expo start --android
npx expo start --ios
npx expo start --web
```

> **Building a release APK / Google Sign-In setup:** for local EAS builds and signing-key (SHA-1) configuration, see [`doc/how-to-build+google-auth.md`](doc/how-to-build+google-auth.md).

---

## Testing

```bash
npm test                 # Run all Jest tests
npm run test:watch       # Watch mode
```

All tests live in `src/api/Tasks/__tests__/`. Jest runs in the Node environment with `babel-jest` and `clearMocks: true`.

---

## Motion Validation Pipeline

The most complex subsystem. All files are in `src/api/Tasks/`:

| File | Role |
|------|------|
| `motionTrackingService.js` | Background `expo-task-manager` task — streams GPS + step counts |
| `motionTaskSubmissionService.js` | Normalises session data and POSTs to the Cloud Function |
| `motionValidationService.js` | Offline queue with exponential backoff (15 s base, 5 min cap, 5 retries), NetInfo auto-flush, Firestore job watcher |
| `motionValidationMessages.js` | User-facing strings for all validation outcomes |

Contract: `src/firebase_config/functions/docs/motion_validation_contract_v2.md`
Active endpoint: `ingest_task` — `validate_walking_task_http` is deprecated.

---

## AI-Assisted Development

This repo is configured for Claude Code with a full agentic development stack: automated hooks, 42 domain skills, and a mix of project-defined and built-in specialist sub-agents. Read this section before starting any non-trivial work.

---

### ⚠️ CLAUDE.md — Keep It Updated

> **This is a hard rule for every contributor.**

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│   CLAUDE.md is the single source of truth for Claude Code.     │
│                                                                 │
│   Every time you add, remove, or change:                        │
│     • a hook in .claude/settings.json                          │
│     • a skill (install or remove from .agents/skills/)         │
│     • a project agent or sub-agent configuration               │
│     • a significant architectural decision or convention        │
│     • a new env variable or service dependency                 │
│                                                                 │
│   → You MUST update CLAUDE.md to reflect that change.          │
│                                                                 │
│   Claude Code reads CLAUDE.md at the start of every session.   │
│   A stale CLAUDE.md = a confused AI = broken automation.        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Who is responsible:** Any developer (human or AI) who modifies the agentic tooling. If Claude Code makes a structural change during a session, it should update CLAUDE.md in that same session.

**What to keep in sync:**
- The hooks table (add new hooks, mark removed ones)
- The skills inventory (update when `skills-lock.json` changes)
- The agents directory (update descriptions if sub-agent roles evolve)
- The Tool Selection Workflow (update when new patterns are discovered)
- Tech stack section (update on major dependency changes)

---

### Hooks — Automatic Code Quality

Hooks live in `.claude/settings.json` and execute **automatically** on Claude Code tool calls — you never invoke them directly.

#### PreToolUse Hooks

| Hook | Fires on | What it does |
|------|----------|-------------|
| **Secret Scanner** | `Write` / `Edit` | Blocks write if it detects private keys, AWS keys, Google API keys, `sk-` tokens, GitHub PATs, or inline `password=`/`secret=`/`token=` assignments. Fix by removing the credential before retrying. |

#### PostToolUse Hooks

All of the following fire on every `Write` or `Edit`, in order:

| Hook | Scope | What it does |
|------|-------|-------------|
| **Prettier** | All files | Auto-formats the saved file in-place |
| **TypeScript** | `.ts` / `.tsx` | Runs `tsc --noEmit`, prints the first 20 errors |
| **Test runner** | `*.test.*` / `*.spec.*` | Runs Jest scoped to that test file |
| **ESLint** | `.js` / `.jsx` / `.ts` / `.tsx` | Lints and prints the first 30 findings |
| **Dependency audit** | `package.json` / lock files | Runs `npm audit`; **blocks** on HIGH or CRITICAL CVEs |
| **TDD check** | Non-test JS/TS | Auto-runs the matching `*.test.*` file if one exists |
| **TS quality** | `.ts` / `.tsx` | Advisory combined ESLint + Prettier check |

#### Stop Hook

| Hook | Fires on | What it does |
|------|----------|-------------|
| **Desktop notification** | Session end | Sends "Task finished" via `notify-send` (Linux) or `osascript` (macOS) |

**Rules for hooks:**
- Never bypass hooks with `--no-verify` or by editing `settings.json` mid-task to skip a check.
- If the secret scanner fires on a false positive, refactor the variable name (e.g., `exampleToken` → `tokenPlaceholder`) rather than disabling the hook.
- If `npm audit` blocks on a HIGH CVE in a new dependency, resolve it before merging — do not add an exception without a documented reason in CLAUDE.md.

---

### Skills — Domain Knowledge on Demand

Skills are invoked via the `Skill` tool inside Claude Code (or typed as `/skill-name` in the prompt). They inject deep domain patterns into the session context.

**42 skills** are installed from [wshobson/agents](https://github.com/wshobson/agents) and pinned in `skills-lock.json`. **3 global skills** live in `~/.claude/skills/`.

#### How to invoke a skill

```
# In the Claude Code prompt:
/react-native-architecture

# Or Claude Code invokes it automatically based on context keywords
```

#### Skills most relevant to this codebase

| Skill | When to use |
|-------|-------------|
| `react-native-architecture` | Any work on the motion pipeline, offline sync, or Expo integrations |
| `react-native-design` | Styling, navigation patterns, Reanimated animations |
| `javascript-testing-patterns` | Writing or fixing Jest tests |
| `tailwind-design-system` | NativeWind className patterns, custom color tokens |
| `auth-implementation-patterns` | Firebase Auth flows, session management |
| `debugging-strategies` | Systematic root cause analysis for any bug |
| `parallel-debugging` | Multi-hypothesis investigation for complex async bugs |
| `error-handling-patterns` | Offline queue error handling, retry logic |
| `typescript-advanced-types` | Complex TypeScript generics or type narrowing |
| `modern-javascript-patterns` | Async/await, destructuring, functional patterns |
| `dependency-upgrade` | Upgrading Expo SDK, React Native, or Firebase |
| `changelog-automation` | Generating release notes from commits |
| `secrets-management` | Handling Firebase credentials, `.env` rotation |
| `gdpr-data-handling` | Privacy controls for EU user data |
| `graphify` (`/graphify`) | Visualise the codebase as an interactive knowledge graph |

#### How to install a new skill

```bash
# Install from the wshobson/agents registry
npx claude skill add <skill-name>

# Then update CLAUDE.md → "Inventory of Skills" section
```

#### How to remove a skill

```bash
npx claude skill remove <skill-name>

# Then update CLAUDE.md → "Inventory of Skills" section
```

---

### Agents — Specialist Sub-Agents

Claude Code can spawn specialist sub-agents for complex tasks. Each starts fresh with no memory of prior sessions — the prompt you give it must be self-contained. Eight are **project-defined** in `.claude/agents/` (Backend Architect, Code Architect, Code Explorer, Code Reviewer Pro, React Pro Engineer, Security Auditor, Systematic Debugger, Test Automator); the rest are **built-in** Claude Code agents.

#### Available agents

| Agent | `subagent_type` | Best used for |
|-------|----------------|---------------|
| **Backend Architect** | `backend-architect` | API design, service decomposition, database schema, perf planning |
| **Claude Code Guide** | `claude-code-guide` | Questions about Claude Code CLI, hooks, MCP, Anthropic API |
| **Code Architect** | `code-architect` | Feature planning before implementation — multi-module changes |
| **Code Explorer** | `code-explorer` | Deep flow tracing, dependency mapping, generating technical docs |
| **Code Reviewer Pro** | `code-reviewer-pro` | PR reviews, post-implementation security/architecture audits |
| **Explore** | `Explore` | Fast codebase searches — find files, grep symbols, quick Q&A |
| **General Purpose** | `general-purpose` | Open-ended research, uncertain targets, multi-step tasks |
| **Plan** | `Plan` | Implementation strategy with tradeoffs before touching code |
| **React Pro Engineer** | `react-pro-engineer` | RN component work, hooks migration, memoisation, test coverage |
| **Security Auditor** | `security-auditor` | OWASP audits, JWT/OAuth checks, dependency CVE scanning |
| **Systematic Debugger** | `systematic-debugger` | Non-obvious bugs, race conditions, async issues, regressions |
| **Test Automator** | `test-automator` | Writing/improving unit, integration, and E2E suites |

#### When to run agents in parallel

If two work streams don't share files, spawn them in a single message:

```
Example — "Add leaderboard to Friends screen":

Parallel:
  code-explorer  → trace the Friends data-fetch flow
  code-explorer  → trace the Stats scoring logic

Then sequential:
  code-architect → design the leaderboard data model
  react-pro-engineer → implement the UI component
  test-automator → write tests
  code-reviewer-pro → final review
```

---

### Tutorial: Your First Agentic Task

**Scenario:** You want to add offline support to the Friends screen.

**Step 1 — Orient yourself**
```
Ask Claude Code: "Explain how the Friends screen fetches data end-to-end"
→ Claude spawns code-explorer automatically for deep tracing
```

**Step 2 — Plan before coding**
```
Ask Claude Code: "Plan how to add offline caching to the Friends screen"
→ Claude uses code-architect to produce a blueprint
→ Review and confirm the plan before proceeding
```

**Step 3 — Implement**
```
Ask Claude Code: "Implement the offline caching plan"
→ Claude uses react-pro-engineer + react-native-architecture skill
→ PostToolUse hooks run automatically on every file save:
   Prettier formats → ESLint lints → tsc checks types → TDD runner fires
```

**Step 4 — Test**
```
Ask Claude Code: "Write tests for the new offline cache logic"
→ Claude uses test-automator + javascript-testing-patterns skill
```

**Step 5 — Review**
```
Ask Claude Code: "Review the changes on this branch"
→ Claude uses code-reviewer-pro
→ Or type: /ultrareview  (multi-agent cloud review, billed separately)
```

**Step 6 — Update CLAUDE.md** if you added a new service, changed the architecture, or installed/removed a skill.

---

### Guidelines & Rules

#### General rules

1. **Always read CLAUDE.md first** in any new session. Claude Code loads it automatically, but you should too — it is the contract between you and the AI.
2. **Never skip hooks.** They are the automated quality gate. If a hook blocks you, fix the root cause rather than disabling the hook.
3. **Confirm before destructive actions.** Claude Code will ask before `git reset --hard`, force-pushes, dropping tables, or deleting branches. Do not override without understanding the consequence.
4. **Do not commit secrets.** The PreToolUse secret scanner is a last-resort safety net, not a workflow — keep credentials in `.env` only.
5. **One PR per logical change.** Do not bundle unrelated refactors with feature work. The agents are better at reviewing focused diffs.

#### Skill rules

- **Do not duplicate skill work.** If you invoke `javascript-testing-patterns`, do not also ask Claude to explain Jest from scratch — let the skill carry the domain knowledge.
- **Skills are read-only context.** They inject patterns; they do not write files themselves. You must then ask Claude to implement based on those patterns.
- **Keep `skills-lock.json` committed.** It pins skill hashes so all contributors use the same skill versions.

#### Agent rules

- **Brief agents like a new colleague.** Include file paths, line numbers, what you have already tried, and what form you want the answer in. Terse prompts produce shallow work.
- **Never delegate understanding.** Do not write "based on your findings, fix the bug." Process the agent's output yourself and give explicit instructions for the next step.
- **Sub-agent results are not visible to the user** until Claude Code relays them. Always ask Claude to summarise the agent's findings if you need to see them.
- **Agents start cold.** They have no memory of prior sessions. Re-provide context in every agent prompt.

#### CLAUDE.md maintenance rules

- After any session that changes the agentic tooling, update CLAUDE.md **before closing the session.**
- When in doubt whether something belongs in CLAUDE.md, ask: "Would a developer starting fresh need this to avoid confusion?" If yes, add it.
- Do not add ephemeral task notes to CLAUDE.md (e.g., "currently fixing bug X"). Keep it structural and durable.

---

## Contributing

1. Fork the repo and create a feature branch from `dev`.
2. Run `npm install`.
3. Copy `.env.example` → `.env` and fill in Firebase values.
4. Make changes — PostToolUse hooks will lint, type-check, and test automatically.
5. Open a PR against `dev` with a clear description of what changed and why.
6. If you installed/removed skills or changed hooks, include a CLAUDE.md update in the same PR.

---

All software provided by this organization is distributed under the **GNU General Public License v3.0 (GPLv3)**, unless stated otherwise. Please check each repository's LICENSE file for full terms and details.
