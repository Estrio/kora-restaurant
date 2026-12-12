import { useEffect, useState } from "react";

export type ImageOverrides = Record<string, string>;

// Map of slotId -> uploaded photo link. Empty until Firebase answers, and
// stays empty if Firebase isn't set up, so the built-in photos show.
// Firebase is loaded only after the page is on screen.
export function useSiteImages(): ImageOverrides {
  const [overrides, setOverrides] = useState<ImageOverrides>({});

  useEffect(() => {
    let cancelled = false;
    import("./firebase")
      .then(({ firebaseReady, fetchSiteImages }) =>
        firebaseReady ? fetchSiteImages() : {},
      )
      .then((result) => {
        if (!cancelled) setOverrides(result);
      })
      .catch((error: unknown) => {
        console.warn("Could not load photos from Firebase:", error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return overrides;
}
