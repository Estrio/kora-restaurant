// Firebase setup. If the settings are missing, the public site keeps
// working with its built-in photos and menu, and the admin page says so.
//
// The public page only needs to read once, so it uses the small "lite"
// Firestore build and loads this file after the page has appeared.

import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  collection,
  getDocs,
  getFirestore,
  type Firestore,
} from "firebase/firestore/lite";
import { firebaseConfig, firebaseReady } from "./firebaseConfig";
import { toMenuItem, type MenuItem } from "./menu";

export { firebaseReady };

// siteImages/{slotId} = { url: string, updatedAt: timestamp }
export const IMAGES_COLLECTION = "siteImages";
// menuItems/{id} = { name, category, description, price, image, order, updatedAt }
export const MENU_COLLECTION = "menuItems";

export type ImageOverrides = Record<string, string>;

let app: FirebaseApp | null = null;

export function firebaseApp(): FirebaseApp | null {
  if (!firebaseReady) return null;
  if (!app) app = initializeApp(firebaseConfig);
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

// Reads the menu from Firebase, in menu order. Empty if it hasn't been copied there yet.
export async function fetchMenu(): Promise<MenuItem[]> {
  const database = db();
  if (!database) return [];
  const snapshot = await getDocs(collection(database, MENU_COLLECTION));
  const items: MenuItem[] = [];
  snapshot.forEach((item) => {
    const parsed = toMenuItem(item.id, item.data());
    if (parsed) items.push(parsed);
  });
  return items.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
