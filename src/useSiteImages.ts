import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db, IMAGES_COLLECTION } from "./firebase";

export type ImageOverrides = Record<string, string>;

// Live map of slotId -> uploaded photo link. Empty until Firebase answers,
// and stays empty if Firebase isn't set up, so the built-in photos show.
export function useSiteImages(): ImageOverrides {
  const [overrides, setOverrides] = useState<ImageOverrides>({});

  useEffect(() => {
    const database = db();
    if (!database) return;
    return onSnapshot(
      collection(database, IMAGES_COLLECTION),
      (snapshot) => {
        const next: ImageOverrides = {};
        snapshot.forEach((item) => {
          const url = item.data().url;
          if (typeof url === "string" && url.startsWith("https://")) {
            next[item.id] = url;
          }
        });
        setOverrides(next);
      },
      (error) => {
        console.warn("Could not load photos from Firebase:", error.message);
      },
    );
  }, []);

  return overrides;
}
