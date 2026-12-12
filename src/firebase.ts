// Firebase setup. The values come from environment variables
// (see .env.example). If they are missing, the public site keeps
// working with its built-in photos and the admin page says so.

import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId,
);

let app: FirebaseApp | null = null;

function getApp(): FirebaseApp | null {
  if (!firebaseReady) return null;
  if (!app) app = initializeApp(config);
  return app;
}

export function db(): Firestore | null {
  const current = getApp();
  return current ? getFirestore(current) : null;
}

export function auth(): Auth | null {
  const current = getApp();
  return current ? getAuth(current) : null;
}

// Name of the Firestore collection that holds one document per photo spot:
// siteImages/{slotId} = { url: string, updatedAt: timestamp }
export const IMAGES_COLLECTION = "siteImages";
