import { useEffect, useState } from "react";
import { firebaseReady } from "./firebaseConfig";
import type { MenuItem } from "./menu";

export type SiteContent = {
  photos: Record<string, string>; // slotId -> uploaded photo link
  menu: MenuItem[] | null; // the Firebase menu, or null to use the built-in one
  loading: boolean;
};

// Loads uploaded photos and the menu from Firebase after the page appears.
// If Firebase isn't set up or can't be reached, the built-in content shows.
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>({
    photos: {},
    menu: null,
    loading: firebaseReady,
  });

  useEffect(() => {
    if (!firebaseReady) return;
    let cancelled = false;

    import("./firebase")
      .then(async ({ fetchSiteImages, fetchMenu }) => {
        const [photos, menu] = await Promise.all([
          fetchSiteImages().catch((error: unknown) => {
            console.warn("Could not load photos from Firebase:", error);
            return {};
          }),
          fetchMenu().catch((error: unknown) => {
            console.warn("Could not load the menu from Firebase:", error);
            return [];
          }),
        ]);
        if (!cancelled) {
          setContent({ photos, menu: menu.length > 0 ? menu : null, loading: false });
        }
      })
      .catch((error: unknown) => {
        console.warn("Could not load Firebase:", error);
        if (!cancelled) setContent({ photos: {}, menu: null, loading: false });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return content;
}
