import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseReady } from "../firebase";
import { cloudinaryReady } from "./cloudinary";
import MenuPanel from "./MenuPanel";
import PhotosPanel from "./PhotosPanel";
import { auth, friendlyError } from "./shared";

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
      {user ? <Dashboard /> : <LoginForm />}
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

type Tab = "menu" | "photos";

function Dashboard() {
  const [tab, setTab] = useState<Tab>("menu");

  return (
    <main className="admin-main">
      <div className="admin-intro">
        <h1>{tab === "menu" ? "Menu" : "Page photos"}</h1>
      </div>
      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "menu"}
          className={tab === "menu" ? "admin-tab active" : "admin-tab"}
          onClick={() => setTab("menu")}
        >
          Menu
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "photos"}
          className={tab === "photos" ? "admin-tab active" : "admin-tab"}
          onClick={() => setTab("photos")}
        >
          Page photos
        </button>
      </div>
      {tab === "menu" ? <MenuPanel /> : <PhotosPanel />}
    </main>
  );
}
