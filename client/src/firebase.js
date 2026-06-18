import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBh_xN7snHBLqE6GRKEjlWYwssklMqo5LI",
  authDomain: "login-data-680b9.firebaseapp.com",
  projectId: "login-data-680b9",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const isFirebaseConfigured = true;

const API_BASE = import.meta.env.VITE_SERVER_URL || "";

async function apiFetch(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const text = await response.text();
    if (!text || !text.trim()) return null;
    return JSON.parse(text);
  } catch { return null; }
}

/** Sign in with Google popup, then try to create server session */
export async function signInWithGoogle() {
  googleProvider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(auth, googleProvider);
  // Best-effort server session creation
  try {
    const idToken = await result.user.getIdToken();
    await apiFetch("/api/auth/session", { method: "POST", body: JSON.stringify({ idToken }) });
  } catch {}
  return result.user;
}

export async function signOutUser() {
  await auth.signOut();
  await apiFetch("/api/auth/logout", { method: "POST" });
}

export default { auth, googleProvider, isFirebaseConfigured, signInWithGoogle, signOutUser };