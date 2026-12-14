import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { getServerSecrets } from "@/config/env";

let cachedApp: App | null = null;

export function isFirebaseAdminConfigured(): boolean {
  const secrets = getServerSecrets();
  const hasEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
  const hasServiceAccount = Boolean(
    secrets.firebaseProjectId &&
      secrets.firebaseClientEmail &&
      secrets.firebasePrivateKey
  );
  return hasEmulator || hasServiceAccount;
}

export function getFirebaseAdminApp(): App {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0]!;
    return cachedApp;
  }

  const secrets = getServerSecrets();

  if (process.env.FIRESTORE_EMULATOR_HOST && secrets.firebaseProjectId) {
    cachedApp = initializeApp({
      projectId: secrets.firebaseProjectId,
      storageBucket: `${secrets.firebaseProjectId}.firebasestorage.app`,
    });
    return cachedApp;
  }

  if (
    !secrets.firebaseProjectId ||
    !secrets.firebaseClientEmail ||
    !secrets.firebasePrivateKey
  ) {
    throw new Error(
      "Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY."
    );
  }

  cachedApp = initializeApp({
    credential: cert({
      projectId: secrets.firebaseProjectId,
      clientEmail: secrets.firebaseClientEmail,
      privateKey: secrets.firebasePrivateKey,
    }),
    storageBucket: `${secrets.firebaseProjectId}.firebasestorage.app`,
  });
  return cachedApp;
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminDb(): Firestore {
  return getFirestore(getFirebaseAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getFirebaseAdminApp());
}
