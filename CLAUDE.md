# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npx expo start          # Expo dev server
```

No lint script is configured.

## Tech Stack

- **Expo SDK 54** / **React Native 0.81.5** / **React 19.1.0**
- **NativeWind 2.x** — Tailwind CSS for React Native. Styles are applied via the `className` prop. Custom colors (`darkgreen`, `fundal`, `earth`, `beige`, `bigbox`, `smallbox`) are defined in `tailwind.config.js`.
- **Babel** — `babel-preset-expo` with two plugins: `nativewind/babel` (enables Tailwind class processing) and `react-native-dotenv` (exposes `.env` values as `import { VAR } from '@env'`).
- **Firebase 12.x** — Auth (with AsyncStorage persistence) + Firestore. Initialized in `src/firebase_config/firebase.js`, which exports `auth` and `db`. All six Firebase config values plus `MOTION_VALIDATION_FUNCTION_URL` are read from `.env` via `@env`.
- **React Navigation 7.x** — native-stack for the root navigator; `react-native-pager-view` for the swipe-based main tab area.
- **Jest 29** — Node test environment, `babel-jest` transform, `clearMocks: true`. All tests are in `src/api/Tasks/__tests__/`.

## Architecture

`App.js` is the entry point. It wraps everything in `SafeAreaProvider` → `AuthProvider` → `NavigationContainer`. It also imports `motionTrackingService` at the top level to register the background task with `expo-task-manager` before the navigator mounts.

**Auth flow:** `AuthContext` (`src/context/AuthContext.js`) listens to Firebase `onAuthStateChanged` and exposes `{ user, loading }` via `useAuthContext()`. `RootNavigator` in `App.js` gates on `user` to show either the `Auth` screen or the protected area.

**Protected navigation:** `MainScreen` renders a `NavBar` + `SwipeableNavigator`. The navigator is a `PagerView` wrapping five full-screen pages in order: Home → Friends → Tasks → Stats → Profile. `Redeem` is a separate native-stack screen pushed from Tasks.

**Source layout:**
```
src/
  api/            # Domain services, no UI
    Auth/
    Tasks/        # Motion pipeline (see below)
    User/
    Stats/
    Friends/
    Redeem/
    Quotes/
  context/        # AuthContext only
  firebase_config/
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

Copy `.env.example` → `.env` and fill in the six `FIREBASE_*` values and `MOTION_VALIDATION_FUNCTION_URL`.