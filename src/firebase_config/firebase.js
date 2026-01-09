import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {
  FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID
} from "@env";

const firebaseConfig = {
  apiKey: FIREBASE_API_KEY || "AIzaSyDXD3vAEtaKSr6YzDNdTRZfi4pcIAdqWZw",
  authDomain: FIREBASE_AUTH_DOMAIN || "greenhabits-627a4.firebaseapp.com",
  projectId: FIREBASE_PROJECT_ID || "greenhabits-627a4",
  storageBucket: FIREBASE_STORAGE_BUCKET || "greenhabits-627a4.firebasestorage.app",
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID || "189097871019",
  appId: FIREBASE_APP_ID || "1:189097871019:web:3bd4f89e7dd71d7cf319ee"
};

console.log("Firebase Config:", firebaseConfig); // Debug log

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);