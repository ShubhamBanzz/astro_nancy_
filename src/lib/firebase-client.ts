"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type Auth,
  type ConfirmationResult,
} from "firebase/auth";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
  type FirebaseStorage,
} from "firebase/storage";
import { getPublicFirebaseConfig } from "@/config/env";
import type { UploadedAsset } from "@/types/models";

let clientApp: FirebaseApp | null = null;

export function isFirebaseBrowserEnabled(): boolean {
  return getPublicFirebaseConfig() !== null;
}

export function getFirebaseBrowserApp(): FirebaseApp | null {
  const config = getPublicFirebaseConfig();
  if (!config) return null;
  if (clientApp) return clientApp;
  clientApp = getApps().length > 0 ? getApp() : initializeApp(config);
  return clientApp;
}

export function getFirebaseBrowserAuth(): Auth | null {
  const app = getFirebaseBrowserApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseBrowserStorage(): FirebaseStorage | null {
  const app = getFirebaseBrowserApp();
  return app ? getStorage(app) : null;
}

export async function signInWithGoogleBrowser(): Promise<string> {
  const auth = getFirebaseBrowserAuth();
  if (!auth) throw new Error("Firebase Auth is not configured.");
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user.getIdToken();
}

export async function sendPhoneOtpBrowser(
  phoneNumber: string,
  recaptchaContainerId: string
): Promise<ConfirmationResult> {
  const auth = getFirebaseBrowserAuth();
  if (!auth) throw new Error("Firebase Auth is not configured.");
  const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
    size: "invisible",
  });
  return signInWithPhoneNumber(auth, phoneNumber, verifier);
}

export async function signOutBrowser(): Promise<void> {
  const auth = getFirebaseBrowserAuth();
  if (auth) {
    await signOut(auth);
  }
}

export async function getBrowserIdToken(): Promise<string | null> {
  const auth = getFirebaseBrowserAuth();
  if (!auth || !auth.currentUser) return null;
  return auth.currentUser.getIdToken();
}

export async function uploadBusinessAsset(params: {
  file: File;
  uid: string;
  businessId: string;
  assetType: "logo" | "photos" | "products" | "catalogue";
}): Promise<UploadedAsset> {
  const storage = getFirebaseBrowserStorage();
  const auth = getFirebaseBrowserAuth();

  // If Firebase Client Storage + Auth are active, upload directly to Firebase Storage
  if (storage && auth?.currentUser) {
    const id = `ast_${Math.random().toString(36).slice(2, 10)}`;
    const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
    const storagePath = `users/${params.uid}/businesses/${params.businessId}/${params.assetType}/${id}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, params.file, {
      contentType: params.file.type,
    });
    const url = await getDownloadURL(storageRef);
    return {
      id,
      name: params.file.name,
      url,
      storagePath,
      contentType: params.file.type,
      sizeBytes: params.file.size,
      uploadedAt: new Date().toISOString(),
    };
  }

  // Otherwise use the server /api/uploads endpoint (handles Local Preview & Firebase Admin upload)
  const form = new FormData();
  form.append("file", params.file);
  form.append("businessId", params.businessId);
  form.append("assetType", params.assetType);

  const token = await getBrowserIdToken();
  const res = await fetch("/api/uploads", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "File upload failed");
  }
  const data = (await res.json()) as { asset: UploadedAsset };
  return data.asset;
}
