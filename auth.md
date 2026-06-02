
  1. cd GreenHabits && npm install @react-native-google-signin/google-signin
  2. Firebase Console → Authentication → Sign-in method → enable Google
  3. Firebase Console → Project Settings:
    - Android app: confirm package com.dragosbraicu9.GreenHabits is registered, add your SHA-1 fingerprint (debug + release), then re-download
  google-services.json into GreenHabits/
    - iOS app: register bundle ID, download GoogleService-Info.plist into GreenHabits/
  4. Google Cloud Console → APIs & Services → Credentials → copy the OAuth 2.0 Web client ID (Firebase auto-creates it) into .env as GOOGLE_WEB_CLIENT_ID.
  This is the one the ID token gets audience-checked against — it's not the Android/iOS client ID.
  5. npx expo prebuild --clean and rebuild via EAS (or expo run:android / expo run:ios locally). Won't work in Expo Go — needs the dev client you already
  have.