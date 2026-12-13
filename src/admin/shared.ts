import { getAuth, type Auth } from "firebase/auth";
import { firebaseApp } from "../firebase";

export function auth(): Auth | null {
  const app = firebaseApp();
  return app ? getAuth(app) : null;
}

export function friendlyError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  if (code === "permission-denied") {
    return "Firebase didn't allow this change. Check that the latest rules from firestore.rules are published, with your admin UID in them.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "That email or password isn't right.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many tries. Please wait a few minutes and try again.";
  }
  if (code === "unavailable") {
    return "Can't reach Firebase. Check your internet connection and try again.";
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
