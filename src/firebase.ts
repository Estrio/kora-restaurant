// Firebase setup. The values come from environment variables
// (see .env.example). If they are missing, the public site keeps
// working with its built-in photos and the admin page says so.
//
// The public page only needs to read photo links once, so it uses the small
// "lite" Firestore build and loads this file after the page has appeared.

import { initializeApp, type FirebaseApp } from "firebase/app";
import { collection, getDocs, getFirestore, type Firestore } from "firebase/firestore/lite";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId,
);

// Firestore collection with one document per photo spot:
// siteImages/{slotId} = { url: string, updatedAt: timestamp }
export const IMAGES_COLLECTION = "siteImages";

export type ImageOverrides = Record<string, string>;

let app: FirebaseApp | null = null;

export function firebaseApp(): FirebaseApp | null {
  if (!firebaseReady) return null;
  if (!app) app = initializeApp(config);
  return app;
}

export function db(): Firestore | null {
  const current = firebaseApp();
  return current ? getFirestore(current) : null;
}

// Reads every uploaded photo link: slotId -> Cloudinary link.
export async function fetchSiteImages(): Promise<ImageOverrides> {
  const database = db();
  if (!database) return {};
  const snapshot = await getDocs(collection(database, IMAGES_COLLECTION));
  const result: ImageOverrides = {};
  snapshot.forEach((item) => {
    const url = item.data().url;
    if (typeof url === "string" && url.startsWith("https://")) {
      result[item.id] = url;
    }
  });
  return result;
}
