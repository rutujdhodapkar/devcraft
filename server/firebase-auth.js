import { admin } from "./firebase.js";

const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = "__session";

export function initFirebaseAuth(app) {
  if (!admin.apps?.length) {
    console.warn("Firebase Admin not initialized — auth routes disabled");
    return;
  }

  const getBaseUrl = (req) =>
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;

  // Create session from Firebase ID token (sent from client after signInWithPopup)
  app.post("/api/auth/session", async (req, res) => {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: "Missing idToken" });
    }
    try {
      const decoded = await admin.auth().verifyIdToken(idToken);
      const sessionCookie = await admin.auth().createSessionCookie(idToken, {
        expiresIn: SESSION_MAX_AGE,
      });
      res.cookie(COOKIE_NAME, sessionCookie, {
        httpOnly: true,
        secure: getBaseUrl(req).startsWith("https"),
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/",
      });
      res.json({
        success: true,
        user: {
          uid: decoded.uid,
          email: decoded.email || "",
          displayName: decoded.name || "",
          photoURL: decoded.picture || "",
        },
      });
    } catch (err) {
      res.status(401).json({ success: false, message: err.message });
    }
  });

  // Get current user from session cookie
  app.get("/api/auth/me", async (req, res) => {
    const sessionCookie = req.cookies?.[COOKIE_NAME];
    if (!sessionCookie) {
      return res.json({ success: true, user: null });
    }
    try {
      const decoded = await admin.auth().verifySessionCookie(sessionCookie, true);
      const user = {
        uid: decoded.uid,
        email: decoded.firebase?.identities?.email?.[0] || decoded.email || "",
        displayName: decoded.name || "",
        photoURL: decoded.picture || "",
      };
      res.json({ success: true, user });
    } catch {
      res.clearCookie(COOKIE_NAME, { path: "/" });
      res.json({ success: true, user: null });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    res.json({ success: true });
  });
}
