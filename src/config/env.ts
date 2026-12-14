/**
 * Public Firebase client configuration (safe for browser).
 * Returns null if Firebase client keys are not configured, enabling
 * seamless local Demo Mode without Firebase console errors.
 */
export interface PublicFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export function getPublicFirebaseConfig(): PublicFirebaseConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim();
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim();
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim();

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: storageBucket || `${projectId}.firebasestorage.app`,
    messagingSenderId: messagingSenderId || "",
    appId,
  };
}

export function isFirebaseClientConfigured(): boolean {
  return getPublicFirebaseConfig() !== null;
}

/**
 * Server-only secrets & configuration.
 * Never import this file from client components.
 */
export function getServerSecrets() {
  if (typeof window !== "undefined") {
    throw new Error("Security violation: getServerSecrets() called in browser context.");
  }

  return {
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
    registrarApiKey: process.env.REGISTRAR_API_KEY?.trim() || "",
    registrarUserId: process.env.REGISTRAR_USER_ID?.trim() || "",
    razorpayKeyId: process.env.RAZORPAY_KEY_ID?.trim() || "",
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || "",
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID?.trim() || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "",
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim() || "",
    firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim() || "",
    gcsBucketName:
      process.env.GCS_BUCKET_NAME?.trim() ||
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ||
      "",
    gcsProjectId:
      process.env.GCS_PROJECT_ID?.trim() ||
      process.env.FIREBASE_PROJECT_ID?.trim() ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
      "",
    gcsClientEmail:
      process.env.GCS_CLIENT_EMAIL?.trim() ||
      process.env.FIREBASE_CLIENT_EMAIL?.trim() ||
      "",
    gcsPrivateKey:
      process.env.GCS_PRIVATE_KEY?.replace(/\\n/g, "\n").trim() ||
      process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim() ||
      "",
    googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim() || "",
    googleSheetsSpreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() || "",
    googleSheetsTabName: process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || "Clients",
    googleSheetsWebhookUrl: process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() || "",
    adminUids: (process.env.ADMIN_UIDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    adminEmails: (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  };
}
