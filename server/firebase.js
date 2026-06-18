import admin from "firebase-admin";

let raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
const databaseURL = process.env.FIREBASE_DATABASE_URL || "https://login-data-680b9-default-rtdb.firebaseio.com";

// Support both raw JSON and base64-encoded JSON
if (raw && !raw.trim().startsWith("{")) {
  try {
    raw = Buffer.from(raw, "base64").toString("utf-8");
  } catch {}
}

let fbApp = null;
let fbRtdb = null;
let firebaseInitError = null;

if (raw) {
  try {
    const firstChar = raw.trim().charAt(0);
    if (firstChar !== "{") {
      firebaseInitError = `FIREBASE_SERVICE_ACCOUNT_KEY does not start with '{' — starts with '${firstChar}'. Ensure it contains the full service account JSON.`;
      console.error(firebaseInitError);
    } else {
      const serviceAccount = JSON.parse(raw);
      if (!serviceAccount.private_key) {
        firebaseInitError = "Service account JSON is missing 'private_key' field.";
        console.error(firebaseInitError);
      } else {
        fbApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          databaseURL,
        });
        fbRtdb = fbApp.database();
        console.log("Firebase Admin initialized successfully");
      }
    }
  } catch (err) {
    firebaseInitError = err.message;
    if (err.message?.includes("pem")) {
      firebaseInitError += " — The private_key may have escaped newlines (\\\\n instead of actual newlines). On Vercel, paste the raw JSON and let Vercel handle escaping.";
    }
    console.error("Firebase Admin init failed:", firebaseInitError);
  }
} else {
  firebaseInitError = "FIREBASE_SERVICE_ACCOUNT_KEY not set";
  console.warn(firebaseInitError + " — Firebase API routes will return errors");
}

export { admin, fbApp, fbRtdb, firebaseInitError };
