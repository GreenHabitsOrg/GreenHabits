# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. It also serves as the operational manual for tool and agent selection.

---

## Commands

```bash
npx expo start          # Expo dev server
expo start --android    # Android emulator
expo start --ios        # iOS simulator
expo start --web        # Web browser
npm test                # Jest test suite
npm run test:watch      # Jest in watch mode
```

No lint script is configured (ESLint runs via PostToolUse hook on every file save).

## Tech Stack

- **Expo SDK 54** / **React Native 0.81.5** / **React 19.1.0**
- **NativeWind 2.x** — Tailwind CSS for React Native. Styles are applied via the `className` prop. Custom colors (`darkgreen`, `fundal`, `earth`, `beige`, `bigbox`, `smallbox`) are defined in `tailwind.config.js`.
- **Babel** — `babel-preset-expo` with two plugins: `nativewind/babel` (enables Tailwind class processing) and `react-native-dotenv` (exposes `.env` values as `import { VAR } from '@env'`).
- **Firebase 12.x** — Auth (with AsyncStorage persistence) + Firestore. Initialized in `src/firebase_config/firebase.js`, which exports `auth` and `db`. The Python Cloud Functions backend lives in `src/firebase_config/functions/`. All six Firebase config values plus `MOTION_VALIDATION_FUNCTION_URL`, `VISUAL_INGEST_FUNCTION_URL`, `VISUAL_VALIDATION_FUNCTION_URL`, and `GOOGLE_WEB_CLIENT_ID` are read from `.env` via `@env`.
- **React Navigation 7.x** — native-stack for the root navigator; `react-native-pager-view` for the swipe-based main tab area.
- **Jest 29** — Node test environment, `babel-jest` transform, `clearMocks: true`. All tests are in `src/api/Tasks/__tests__/`.

## Architecture

`App.js` is the root component (mounted by `index.js`). It wraps everything in `SafeAreaProvider` → `AuthProvider` → `StatsProvider` → `NavigationContainer`. It imports `motionTrackingService` at the top level to register the background task with `expo-task-manager` before the navigator mounts, and configures `expo-notifications` for push registration and notification deep-link routing (via the `NotificationBootstrap` component).

**Auth flow:** `AuthContext` (`src/context/AuthContext.js`) listens to Firebase `onAuthStateChanged` and exposes `{ user, loading }` via `useAuthContext()`. `RootNavigator` in `App.js` gates on `user` to show either the `Auth` screen or the protected area.

**Protected navigation:** `MainScreen` renders a `NavBar` + `SwipeableNavigator`. The navigator is a `PagerView` wrapping five full-screen pages in order: Home → Friends → Tasks → Stats → Profile. `Redeem` is a separate native-stack screen pushed from Tasks.

**Source layout:**
```
src/
  api/            # Domain services, no UI
    Auth/
    Tasks/             # Motion validation pipeline (see below)
    VisualValidation/  # Photo-based task validation
    Recycling/
    Notifications/     # Push registration + reminders
    User/
    Stats/
    Friends/
    Redeem/
    Quotes/
  context/          # AuthContext + StatsContext
  firebase_config/  # firebase.js (auth + db) + functions/ (Python Cloud Functions)
  frontend/
    navigation/   # SwipeableNavigator (PagerView)
    page/         # One component per screen
    components/   # Feature-grouped UI components
```

## Motion Validation Pipeline

The most complex part of the codebase. All files are in `src/api/Tasks/`:

1. **`motionTrackingService.js`** — registers a background `expo-task-manager` task that streams `expo-location` updates and accumulates step counts from `expo-sensors`. Registered at app startup via the top-level import in `App.js`.
2. **`motionTaskSubmissionService.js`** — normalises a completed session into a payload and POSTs it to the `MOTION_VALIDATION_FUNCTION_URL` Cloud Function.
3. **`motionValidationService.js`** — AsyncStorage-backed offline queue. Retries with exponential backoff (15 s base, 5 min cap, max 5 attempts). Uses `@react-native-community/netinfo` to auto-flush on reconnect. Watches the Firestore `validation_jobs` collection for job status updates.
4. **`motionValidationMessages.js`** — user-facing strings for all validation outcomes.

## Environment Setup

Copy `.env.example` → `.env` and fill in the six `FIREBASE_*` values, the Cloud Function URLs (`MOTION_VALIDATION_FUNCTION_URL`, `VISUAL_INGEST_FUNCTION_URL`, and the optional `VISUAL_VALIDATION_FUNCTION_URL`), and `GOOGLE_WEB_CLIENT_ID` (for Google Sign-In).

---

## Active Hooks (`.claude/settings.json`)

These hooks fire automatically on every relevant tool call — no invocation needed.

### PreToolUse — Secret Scanner
- **Trigger:** Any `Write` or `Edit` tool call
- **Action:** Scans content for credential patterns (private keys, AWS access keys, Google API keys, `sk-` tokens, GitHub PATs, inline `password=`/`secret=`/`token=` assignments)
- **On match:** Blocks the write and returns an error — remove the secret before retrying

### PostToolUse — Code Quality Pipeline
Fires on every `Write` or `Edit` in sequence:

| Hook | Trigger | Action |
|------|---------|--------|
| **Prettier** | Any file | Auto-formats the saved file |
| **TypeScript check** | `.ts` / `.tsx` files | Runs `tsc --noEmit`, prints first 20 errors |
| **Test runner** | `*.test.*` / `*.spec.*` files | Runs Jest for that test file only |
| **ESLint** | `.js` / `.jsx` / `.ts` / `.tsx` | Lints the saved file, prints first 30 findings |
| **Dependency audit** | `package.json`, lock files, `requirements.txt`, `Cargo.toml` | Runs `npm audit` / `pip-audit` / `cargo audit`; blocks on HIGH/CRITICAL |
| **TDD check** | Non-test `.js/.ts` files | Runs the matching `*.test.*` if one exists |
| **TS quality check** | `.ts` / `.tsx` files | Combined ESLint + Prettier check, reports as advisory |

### Stop — Desktop Notification
- **Trigger:** Claude Code session ends
- **Action:** Sends a system notification ("Task finished") via `notify-send` (Linux) or `osascript` (macOS)

---

## Directory of Agents

These specialized sub-agents are invoked via the `Agent` tool with the matching `subagent_type`. Eight are **project-defined** in `.claude/agents/` (Backend Architect, Code Architect, Code Explorer, Code Reviewer Pro, React Pro Engineer, Security Auditor, Systematic Debugger, Test Automator); the remaining entries below (Claude Code Guide, Explore, General Purpose, Plan, Statusline Setup) are **built-in** Claude Code agents with no project definition file.

| Agent | `subagent_type` | When to use |
|-------|----------------|-------------|
| **Backend Architect** | `backend-architect` | Greenfield service design, API tradeoffs, microservice decomposition, database schema, distributed systems, performance planning |
| **Claude Code Guide** | `claude-code-guide` | Questions about Claude Code CLI features, hooks, MCP servers, the Anthropic API, or the Claude Agent SDK |
| **Code Architect** | `code-architect` | Planning a new feature before writing code — especially features touching multiple modules or requiring new data flows |
| **Code Explorer** | `code-explorer` | Deep codebase tracing, execution flow mapping, dependency analysis, generating technical documentation for existing code |
| **Code Reviewer Pro** | `code-reviewer-pro` | PR reviews, post-implementation security/architecture audits, mentoring-style feedback on recently changed code |
| **Explore** | `Explore` | Fast codebase searches: find files by pattern, grep for symbols, answer "how does X work" across the repo |
| **General Purpose** | `general-purpose` | Open-ended research, multi-step tasks that don't fit a specialist, searching when the target is uncertain |
| **Plan** | `Plan` | Designing an implementation strategy before touching code — produces step-by-step plans with tradeoff analysis |
| **React Pro Engineer** | `react-pro-engineer` | React/React Native component creation, hooks migration, performance optimisation (memoisation, state placement), test coverage |
| **Security Auditor** | `security-auditor` | Security assessments, JWT/OAuth audits, OWASP Top 10 checks, dependency CVE scanning, compliance gap analysis |
| **Statusline Setup** | `statusline-setup` | Configuring the Claude Code status-line display setting only |
| **Systematic Debugger** | `systematic-debugger` | Non-obvious bugs, race conditions, async issues, memory leaks, regression hunting across commits |
| **Test Automator** | `test-automator` | Writing or improving unit/integration/E2E test suites, setting up test infrastructure, debugging flaky tests |

---

## Inventory of Skills

Skills are invoked via the `Skill` tool (or typed as `/skill-name`). They inject specialised domain knowledge and patterns into the current context.

### Global Skills (`~/.claude/skills/`)

| Skill | Trigger | Purpose |
|-------|---------|---------|
| `graphify` | `/graphify` | Converts any input (code, docs, images) into an interactive knowledge graph with community detection, HTML output, GraphRAG JSON, and an audit report |
| `find-docs` | Automatic | Fetches up-to-date docs, API references, and code examples for any library or framework via Context7 |
| `context7-mcp` | Automatic | Activates Context7 MCP for library/framework questions; fetches live docs instead of relying on training data |

### Project Skills (`.agents/skills/`) — 42 total

#### React Native & Mobile

| Skill | Purpose |
|-------|---------|
| `react-native-architecture` | Production RN apps with Expo, navigation, native modules, offline sync — directly relevant to this codebase |
| `react-native-design` | RN styling, navigation patterns, Reanimated animations |
| `react-modernization` | Migrate class components to hooks, adopt concurrent React features |
| `mobile-android-design` | Material Design 3 + Jetpack Compose patterns |
| `mobile-ios-design` | iOS HIG + SwiftUI patterns |
| `responsive-design` | Adaptive layouts, container queries, fluid typography |

#### JavaScript / TypeScript

| Skill | Purpose |
|-------|---------|
| `modern-javascript-patterns` | ES6+ patterns: async/await, destructuring, functional programming |
| `typescript-advanced-types` | Generics, conditional types, mapped types, strict typing |
| `javascript-testing-patterns` | Jest, Vitest, Testing Library — unit, integration, and E2E |

#### UI / Styling

| Skill | Purpose |
|-------|---------|
| `tailwind-design-system` | Tailwind CSS v4 design tokens, component libraries — relevant to NativeWind usage here |
| `web-component-design` | React/Vue/Svelte component patterns, CSS-in-JS, accessibility |

#### Backend / Architecture

| Skill | Purpose |
|-------|---------|
| `api-design-principles` | REST + GraphQL API design, naming conventions, versioning |
| `microservices-patterns` | Service boundaries, event-driven communication, resilience |
| `auth-implementation-patterns` | JWT, OAuth2, session management, RBAC |
| `error-handling-patterns` | Exceptions, Result types, graceful degradation across languages |
| `debugging-strategies` | Systematic root cause analysis, profiling, cross-stack debugging |
| `parallel-debugging` | Competing-hypothesis debugging with parallel investigation tracks |
| `parallel-feature-development` | File ownership, conflict avoidance, interface contracts for multi-agent work |
| `multi-reviewer-patterns` | Parallel code reviews across quality dimensions with consolidated reporting |
| `code-review-excellence` | Constructive PR feedback, review standards, mentoring |

#### Security & Compliance

| Skill | Purpose |
|-------|---------|
| `secrets-management` | Vault, AWS Secrets Manager, CI/CD credential rotation |
| `gdpr-data-handling` | Consent management, data subject rights, privacy by design |

#### Python (utility when Cloud Functions are in scope)

| Skill | Purpose |
|-------|---------|
| `python-performance-optimization` | cProfile, memory profilers, bottleneck analysis |
| `python-testing-patterns` | pytest, fixtures, mocking, TDD |
| `python-code-style` | PEP 8, linting, docstrings, naming conventions |
| `python-type-safety` | Type hints, generics, protocols, mypy/pyright |
| `python-design-patterns` | KISS, SRP, composition over inheritance |
| `python-error-handling` | Validation, exception hierarchies, partial failure handling |
| `python-resilience` | Retries, exponential backoff, timeouts, fault-tolerant decorators |
| `python-observability` | Structured logging, metrics, distributed tracing |
| `python-configuration` | Environment variables, pydantic-settings, secret management |
| `python-background-jobs` | Task queues, workers, event-driven architecture |
| `python-resource-management` | Context managers, cleanup, streaming |
| `python-project-structure` | Module architecture, public API design with `__all__` |
| `python-packaging` | pyproject.toml, setup.py, PyPI publishing |
| `python-anti-patterns` | Common pitfalls checklist for code review |
| `async-python-patterns` | asyncio, concurrent programming, async/await |

#### DevOps / Process

| Skill | Purpose |
|-------|---------|
| `changelog-automation` | Keep a Changelog format, release notes from commits/PRs |
| `dependency-upgrade` | Major version upgrades with staged rollout and compatibility analysis |
| `cost-optimization` | Cloud cost rightsizing across AWS/Azure/GCP |
| `context-driven-development` | Creates and maintains project context artefacts (product.md, tech-stack.md) |
| `prompt-engineering-patterns` | Advanced LLM prompt techniques for production reliability |

---

## Tool Selection Workflow

When a task arrives, follow this decision sequence before taking any action:

### Step 1 — Identify the Core Objective

Read the user's prompt and answer these questions:
- Is this **exploration** (understand existing code) or **construction** (write/change code)?
- Is this **planning** (what should we build?) or **execution** (build it now)?
- Does it span **multiple files/modules** or is it **localised**?
- Does it involve **security**, **testing**, **UI**, **backend**, or **devops** concerns?

### Step 2 — Cross-Reference Available Resources

| Objective type | Primary resource |
|---------------|-----------------|
| Understand how a feature works end-to-end | `code-explorer` agent |
| Plan a multi-module feature before coding | `code-architect` agent or `Plan` agent |
| Write/refactor React Native UI | `react-pro-engineer` agent + `react-native-architecture` skill |
| Debug a non-obvious or async bug | `systematic-debugger` agent + `parallel-debugging` skill |
| Review code for quality / security | `code-reviewer-pro` agent or `security-auditor` agent |
| Write tests | `test-automator` agent + `javascript-testing-patterns` skill |
| Backend / API design decisions | `backend-architect` agent + `api-design-principles` skill |
| Library/framework API questions | `find-docs` skill → Context7 MCP (`resolve-library-id` then `query-docs`) |
| Search codebase for a file or symbol | `Explore` agent (quick/medium/very thorough) |
| Security assessment | `security-auditor` agent + `auth-implementation-patterns` / `secrets-management` skills |
| Parallel work across multiple streams | `parallel-feature-development` skill to define ownership, then spawn agents in parallel |
| Build a knowledge graph of the repo | `/graphify` skill |

### Step 3 — Formulate an Execution Plan

Before calling any tool or agent, state (internally):
1. **What** needs to happen (the deliverable)
2. **Which** agent/skill handles it
3. **What inputs** that agent/skill needs (file paths, line numbers, context)
4. **What order** — identify dependencies (e.g., exploration must complete before implementation)

For tasks requiring more than ~3 exploratory queries, spawn an `Explore` or `code-explorer` agent to protect the main context window.

### Step 4 — Chain Agents and Skills for Multi-Step Tasks

When a task requires multiple phases, chain them explicitly:

```
Example: "Add offline caching to the Friends screen"

1. code-explorer  → trace current Friends data-fetch flow, identify touch points
2. code-architect → design the offline cache layer given findings
3. react-pro-engineer → implement the UI changes
4. test-automator → write tests for the new behaviour
5. code-reviewer-pro → review the full changeset before PR
```

For independent work streams (e.g., frontend + backend changes that don't share files), launch agents **in parallel** in a single message using multiple `Agent` tool calls.

### Step 5 — Verify Before Reporting Done

- For code changes: confirm the PostToolUse hooks (ESLint, TypeScript, tests) passed.
- For UI changes: start the dev server and exercise the feature path in a browser/simulator.
- For agent results: read the actual changed files — trust what the diff shows, not what the agent summary claims.

---

## MCP Servers

| Server | When to use |
|--------|-------------|
| **context7** (`mcp__context7__resolve-library-id` + `mcp__context7__query-docs`) | Any question about a library's API, config options, version migration, or setup. Always call `resolve-library-id` first, then `query-docs` with the full question. If the answer is unsatisfactory, retry `query-docs` with `researchMode: true`. |
| **IDE** (`mcp__ide__executeCode`, `mcp__ide__getDiagnostics`) | Running code in the IDE context or fetching live diagnostics |
