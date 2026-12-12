import { useCallback, useEffect, useState } from "react";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore/lite";
import {
  db,
  fetchSiteImages,
  firebaseApp,
  firebaseReady,
  IMAGES_COLLECTION,
  type ImageOverrides,
} from "../firebase";
import { allSlots, sized, type ImageSlot } from "../siteImages";
import { cloudinaryReady, uploadImage } from "./cloudinary";

function auth(): Auth | null {
  const app = firebaseApp();
  return app ? getAuth(app) : null;
}

function friendlyError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  if (code === "permission-denied") {
    return "This account isn't allowed to change photos. Check the admin UID in your Firestore rules.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "That email or password isn't right.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many tries. Please wait a few minutes and try again.";
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(firebaseReady);

  useEffect(() => {
    const firebaseAuth = auth();
    if (!firebaseAuth) return;
    return onAuthStateChanged(firebaseAuth, (next) => {
      setUser(next);
      setChecking(false);
    });
  }, []);

  if (!firebaseReady || !cloudinaryReady) {
    return (
      <div className="admin-shell">
        <AdminHeader />
        <div className="admin-card">
          <h1>Admin isn't set up yet</h1>
          <p>
            The Firebase and Cloudinary settings are missing from this build.
            Add them as environment variables (see <code>.env.example</code> and
            the README), then deploy again.
          </p>
          <a className="admin-link" href="/">Back to the website</a>
        </div>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="admin-shell">
        <AdminHeader />
        <p className="admin-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <AdminHeader user={user} />
      {user ? <PhotoManager /> : <LoginForm />}
    </div>
  );
}

function AdminHeader({ user }: { user?: User | null }) {
  return (
    <header className="admin-header">
      <a className="admin-logo" href="/">
        KŌRA<span>.</span> <small>Admin</small>
      </a>
      {user && (
        <div className="admin-user">
          <span>{user.email}</span>
          <button
            type="button"
            className="admin-button admin-button-quiet"
            onClick={() => {
              const firebaseAuth = auth();
              if (firebaseAuth) void signOut(firebaseAuth);
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firebaseAuth = auth();
    if (!firebaseAuth) return;
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-card admin-login" onSubmit={handleSubmit}>
      <h1>Sign in</h1>
      <p className="admin-muted">Only the restaurant's admin account can change photos.</p>
      <label>
        Email
        <input
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button type="submit" className="admin-button" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function PhotoManager() {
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
  const groups: ImageSlot["group"][] = ["Page", "Menu"];

  return (
    <main className="admin-main">
      <div className="admin-intro">
        <h1>Website photos</h1>
        <p className="admin-muted">
          Pick a new photo for any spot. It uploads to Cloudinary and shows on
          the website the next time the page is opened. Landscape photos work best.
        </p>
        {loadError && <p className="admin-error" role="alert">{loadError}</p>}
      </div>
      {groups.map((group) => (
        <section key={group} className="admin-group">
          <h2>{group === "Page" ? "Page photos" : "Menu dishes"}</h2>
          <div className="admin-grid">
            {allSlots
              .filter((slot) => slot.group === group)
              .map((slot) => (
                <SlotCard
                  key={slot.id}
                  slot={slot}
                  currentUrl={photos[slot.id]}
                  onChanged={reload}
                />
              ))}
          </div>
        </section>
      ))}
    </main>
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
