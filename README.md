# GreenHabits Mobile

GreenHabits Mobile is the B2C React Native app built with Expo. It lets users track eco-friendly tasks, earn points, view stats, and redeem rewards while sharing the same Firebase backend used by the web dashboard.

## Tech Stack

| Area | Technology |
|---|---|
| App Runtime | Expo SDK 54 |
| UI | React Native 0.81 + NativeWind |
| Language | JavaScript/TypeScript |
| Navigation | React Navigation |
| Backend | Firebase Auth + Firestore |
| Persistence | AsyncStorage |

## Project Structure

- `src/api/` - Firestore/Auth services by domain (Auth, Tasks, Stats, User, Friends, Redeem)
- `src/context/` - App-level context providers (auth/session)
- `src/firebase_config/` - Firebase initialization and exports
- `src/frontend/navigation/` - Navigation containers
- `src/frontend/page/` - Mobile screens
- `src/frontend/components/` - Screen-level UI components and local assets

## Prerequisites

- Node.js 18+
- npm 9+
- Expo CLI available through `npx expo`
- A Firebase project with Auth + Firestore enabled

## Environment Configuration

Create a `.env` file in the `GreenHabits` root:

```env
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=...
FIREBASE_PROJECT_ID=...
FIREBASE_STORAGE_BUCKET=...
FIREBASE_MESSAGING_SENDER_ID=...
FIREBASE_APP_ID=...
```

The app reads these through `react-native-dotenv` using the `@env` import path.

## Install & Run

```bash
npm install
npm run start
```

Common targets:

```bash
npm run android
npm run ios
npm run web
```

## Notes

- This app currently uses `firebase@^12.7.0` while the web app uses a newer compatible 12.x version.
- Mobile defaults now include `settings.workplaceAnonymity` to stay aligned with the web settings schema.

## Motion Validation Contract

- Phase 1 contract v2 is documented at `src/firebase_config/functions/docs/motion_validation_contract_v2.md`.
- `ingest_task` is the supported mobile endpoint for motion validation.
- `validate_walking_task_http` is deprecated and kept only as a temporary compatibility alias.
