import { useCallback, useEffect, useState } from "react";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore/lite";
import { db, fetchSiteImages, IMAGES_COLLECTION, type ImageOverrides } from "../firebase";
import { pageSlots, sized, type ImageSlot } from "../siteImages";
import { uploadImage } from "./cloudinary";
import { friendlyError } from "./shared";

// The big photos on the page (top banner, Our Story, Experience).
// Dish photos are changed on the Menu tab.
export default function PhotosPanel() {
  const [photos, setPhotos] = useState<ImageOverrides>({});
  const [loadError, setLoadError] = useState("");

  const reload = useCallback(async () => {
    try {
      setPhotos(await fetchSiteImages());
      setLoadError("");
    } catch (caught) {
      setLoadError(friendlyError(caught));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchSiteImages()
      .then((result) => {
        if (!cancelled) setPhotos(result);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setLoadError(friendlyError(caught));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="admin-group">
      <p className="admin-muted">
        Pick a new photo for any spot. It shows on the website the next time
        the page is opened. Landscape photos work best.
      </p>
      {loadError && <p className="admin-error" role="alert">{loadError}</p>}
      <div className="admin-grid">
        {pageSlots.map((slot) => (
          <SlotCard key={slot.id} slot={slot} currentUrl={photos[slot.id]} onChanged={reload} />
        ))}
      </div>
    </section>
  );
}

function SlotCard({
  slot,
  currentUrl,
  onChanged,
}: {
  slot: ImageSlot;
  currentUrl?: string;
  onChanged: () => Promise<void>;
}) {
  const [busy, setBusy] = useState<"" | "upload" | "reset">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const inputId = `file-${slot.id}`;

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    const database = db();
    if (!file || !database) return;
    setBusy("upload");
    setError("");
    setMessage("");
    try {
      const url = await uploadImage(file);
      await setDoc(doc(database, IMAGES_COLLECTION, slot.id), {
        url,
        updatedAt: serverTimestamp(),
      });
      await onChanged();
      setMessage("Photo updated.");
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy("");
    }
  }

  async function handleReset() {
    const database = db();
    if (!database) return;
    if (!window.confirm(`Go back to the original photo for ${slot.label}?`)) return;
    setBusy("reset");
    setError("");
    setMessage("");
    try {
      await deleteDoc(doc(database, IMAGES_COLLECTION, slot.id));
      await onChanged();
      setMessage("Back to the original photo.");
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy("");
    }
  }

  const shown = currentUrl ? sized(currentUrl, 600) : slot.defaultUrl;

  return (
    <article className="admin-slot">
      <div className="admin-slot-image">
        <img src={shown} alt={slot.label} loading="lazy" />
        <span className={currentUrl ? "admin-badge admin-badge-new" : "admin-badge"}>
          {currentUrl ? "Your photo" : "Original"}
        </span>
      </div>
      <div className="admin-slot-body">
        <h3>{slot.label}</h3>
        <div className="admin-slot-actions">
          <label
            htmlFor={inputId}
            className={busy ? "admin-button is-disabled" : "admin-button"}
            aria-disabled={busy !== ""}
          >
            {busy === "upload" ? "Uploading…" : "Replace photo"}
          </label>
          <input
            id={inputId}
            className="admin-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={busy !== ""}
          />
          {currentUrl && (
            <button
              type="button"
              className="admin-button admin-button-quiet"
              onClick={handleReset}
              disabled={busy !== ""}
            >
              {busy === "reset" ? "Resetting…" : "Use original"}
            </button>
          )}
        </div>
        {message && <p className="admin-ok" role="status">{message}</p>}
        {error && <p className="admin-error" role="alert">{error}</p>}
      </div>
    </article>
  );
}
