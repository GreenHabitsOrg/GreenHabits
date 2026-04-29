# PR Review Findings — Branch `112-releaseFix` → `dev`

**Date:** 2026-04-29
**Stack:** React Native 0.81.5 / Expo SDK 54 / Firebase 12 / EAS Build

---

## 🔴 Blockers

### B1. 89 MB APK committed to the repository (`latest-preview.apk`)
The binary permanently bloats the repo; every future clone pulls it. Remove from tracking and add build artifact patterns to `.gitignore`:
```bash
git rm --cached latest-preview.apk
# .gitignore additions:
*.apk
*.aab
```

### B2. EAS project and owner swapped to a personal account (`app.json`)
```diff
- "projectId": "dfdbeada-0344-4dfa-9770-7059151ce565"
+ "projectId": "c0d55d6c-e22d-4747-9de9-e9a5e1cadf6f"
+ "owner": "snif6921"
```
Every `eas build` / `eas update` and all push credentials now belong to one developer's personal EAS account. If unintentional, revert. Must be explicitly confirmed in the PR description by the team.

### B3. Dev login bypass is now dead code (`src/frontend/page/Auth.js:14-22`)
`setIsAuthenticated` was correctly removed (auth state is now driven by `AuthContext`/`onAuthStateChanged`), but the test-credentials branch was left behind:
```js
if (auth.email === "test@green.com" && auth.password === "123") {
    return; // does nothing — user is stuck on the login screen
}
```
Either delete this block or wrap in `__DEV__` and call `auth.submitAuth()` / `loginUserWithEmail()` so it actually works.

### B4. `react-native-pager-view` pinned by hand without Expo's compatibility check (`package.json`)
```diff
- "react-native-pager-view": "^8.0.0"
+ "react-native-pager-view": "6.9.1"
```
Expo publishes a known-good version per SDK release. A mismatched pin causes silent native crashes. Fix:
```bash
npx expo install --fix
npx expo-doctor
```

---

## 🟡 Suggestions

### S1. `expo start --go` contradicts `expo-dev-client` (`package.json`)
```diff
- "android": "expo start --android"
+ "android": "expo start --go --android"
```
`expo-dev-client` is listed as a dependency, meaning the project expects dev builds. `--go` forces Expo Go instead, which cannot load native modules outside Expo's own bundle. Remove `--go`; add a separate `android:go` script if Expo Go is needed for some contributors.

### S2. `newArchEnabled: false` reverted without justification (`app.json`)
SDK 54 ships New Arch enabled by default. This is a capability and performance regression. If it is a temporary workaround for `pager-view` 6.x (old-arch only), say so in a comment and open a tracking issue to re-enable it once `pager-view` is upgraded.

### S3. Android swipe fallback has no explanation (`src/frontend/navigation/SwipeableNavigator.js`)
```js
const disablePagerOnAndroid = Platform.OS === 'android';
```
There is no comment explaining why swipe is entirely disabled on Android. Add a comment pointing to the root cause and a tracking issue.

### S4. Android map gate has no explanation (`src/frontend/page/Home.js`)
```js
const shouldRenderMap = Platform.OS !== 'android';
```
`RecyclingMap` is a `WebView` wrapping Leaflet — WebView works fine on Android — so the reason for this gate is unclear. Add a comment. Consider a "Map unavailable on Android" placeholder instead of silent absence.

### S5. Dynamic `import("firebase/auth")` is unnecessary (`src/api/Auth/authService.js:107`)
```js
const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
```
`firebase/auth` is already imported statically at the top of the same file, so this dynamic import saves zero bundle size and only adds an async tick and a race-condition surface. Move `GoogleAuthProvider` and `signInWithPopup` into the existing static import.

### S6. Duplicate env validation — babel and runtime (`babel.config.js` + `src/firebase_config/firebase.js`)
`allowUndefined: false` in babel-plugin-dotenv fails the build on any undefined `@env` reference. The new runtime check in `firebase.js` catches empty-string values. They overlap but cover different cases. Pick one as the primary gate and document the choice; having two silent-fail modes at different stages confuses debugging.

### S7. No tests added for changed auth flow
The `loginUserWithGoogle` platform gate (`Platform.OS !== "web"`) and the removal of `setIsAuthenticated` are both untested. Add unit tests that assert the function throws on native and calls `signInWithPopup` on web.

### S8. Firebase error message could be clearer (`src/firebase_config/firebase.js:37`)
```js
// current
const errorMessage = `[firebase] Missing required config keys: ${missingFirebaseKeys.join(", ")}`;
// suggested
const errorMessage =
  `[firebase] Missing config keys: ${missingFirebaseKeys.join(", ")}. ` +
  `Check your .env (loaded via react-native-dotenv) and rebuild.`;
```

---

## 🔵 Nitpicks

### N1. Three separate `react-native` imports in `Home.js`
```js
import { StatusBar, View, Text, Image } from 'react-native';
import { Animated } from 'react-native';
import { Platform } from 'react-native';
// → consolidate into one line
import { Animated, Image, Platform, StatusBar, Text, View } from 'react-native';
```

### N2. `eas.json` indentation and missing trailing newline
Every line has a 3-space leading indent; should be standard 2-space. File also has no trailing newline.

### N3. `firebase.js:41` trailing whitespace
Three spaces on an otherwise blank line between the validation block and `initializeApp`.

### N4. Comments in `tsconfig.json`
TypeScript supports JSONC, but strict JSON parsers will reject it. The comments only restate the Expo docs and can be removed.

---

## Additional Findings (Step 11 Sweep)

- **`RecyclingMap.js` loads Leaflet from `unpkg.com`** — third-party CDN dependency at runtime; could break if unpkg is unreachable or changes the URL scheme. Consider bundling Leaflet locally.
- **`RecyclingMap.js` hardcodes Paris coordinates** — `L.map('map').setView([48.8566, 2.3522], 12)`. If the app is location-aware, it should use `expo-location` (already in deps) to center on the user.
- **`firebase-admin` and `firebase-functions` in `devDependencies`** — these are server-side Node packages that have no place in a React Native client bundle. Move them to a separate `functions/` workspace or remove if unused.
- **`expo-dev-client` not declared as an Expo plugin in `app.json`** — standard EAS setup expects `"plugins": ["expo-dev-client"]` to generate the correct native code. Verify the dev build actually embeds the dev client.
- **`package-lock.json` has ~400 lines of churn** — re-running `npx expo install --fix` may change this further; ensure the final lockfile is committed cleanly after dependency decisions are settled.

---

## Execution Plan

1. Remove `latest-preview.apk` and add `*.apk` / `*.aab` to `.gitignore`.
2. Confirm or revert the EAS `projectId` / `owner` change in the PR description.
3. Delete (or properly fix with `__DEV__`) the `test@green.com` bypass in `Auth.js`.
4. Run `npx expo install --fix && npx expo-doctor` to get the correct `pager-view` version.
5. Remove `--go` from `android`/`ios`/`web` scripts; add `android:go` if needed.
6. Add code comments in `SwipeableNavigator.js`, `Home.js`, and `app.json` (or adjacent docs) explaining each Android workaround.
7. Move `GoogleAuthProvider` and `signInWithPopup` to the static import in `authService.js`.
8. Decide on a single env validation layer (babel vs. runtime); remove the other.
9. Add unit tests for `loginUserWithGoogle` platform gating.
10. Reformat `eas.json`, consolidate `Home.js` imports, trim trailing whitespace in `firebase.js`.
11. Pre-merge: `npx expo-doctor` clean, `npm test` green, smoke-test email login, Android nav, and Android home.
