import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getServerSecrets } from "@/config/env";
import type { UserDoc, UserRole } from "@/types/models";
import { getUserById, nowIso, upsertUser } from "./db";
import { getAdminAuth, isFirebaseAdminConfigured } from "./firebase-admin";

export const DEMO_SESSION_COOKIE = "dhanvera_demo_uid";

export interface AuthenticatedContext {
  uid: string;
  role: UserRole;
  user: UserDoc;
  mode: "firebase" | "local_preview";
}

function resolveBootstrapRole(uid: string, email: string | null, claimRole?: unknown): UserRole {
  if (claimRole === "admin") return "admin";
  const secrets = getServerSecrets();
  if (secrets.adminUids.includes(uid)) return "admin";
  if (email && secrets.adminEmails.includes(email.toLowerCase())) return "admin";
  return "owner";
}

/**
 * Verifies the caller's identity on the server.
 * - When Firebase Admin SDK is configured: strictly verifies the Firebase ID token.
 * - When running in Local Preview Mode (no Firebase creds configured): uses the
 *   demo session cookie/header, keeping owner vs admin separation intact.
 */
export async function authenticateRequest(
  req: NextRequest
): Promise<AuthenticatedContext | null> {
  if (isFirebaseAdminConfigured()) {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) return null;

    try {
      const decoded = await getAdminAuth().verifyIdToken(token);
      const email = decoded.email || null;
      const phone = decoded.phone_number || null;
      const role = resolveBootstrapRole(decoded.uid, email, decoded.role);
      const existing = await getUserById(decoded.uid);
      const ts = nowIso();
      const user: UserDoc = existing
        ? {
            ...existing,
            email: email ?? existing.email,
            phone: phone ?? existing.phone,
            role,
            updatedAt: ts,
          }
        : {
            uid: decoded.uid,
            email,
            phone,
            displayName: (decoded.name as string | undefined) || null,
            role,
            preferredUiLanguage: "en",
            createdAt: ts,
            updatedAt: ts,
          };
      await upsertUser(user);
      return {
        uid: decoded.uid,
        role,
        user,
        mode: "firebase",
      };
    } catch {
      return null;
    }
  }

  // Local Preview Mode (no Firebase Admin creds configured)
  const cookieStore = await cookies();
  const demoUid =
    req.headers.get("x-demo-uid")?.trim() ||
    cookieStore.get(DEMO_SESSION_COOKIE)?.value?.trim();

  if (!demoUid) return null;

  const isDemoAdmin = demoUid === "demo-admin-1";
  const existing = await getUserById(demoUid);
  if (existing) {
    return {
      uid: existing.uid,
      role: existing.role,
      user: existing,
      mode: "local_preview",
    };
  }

  const ts = nowIso();
  const fallbackUser: UserDoc = {
    uid: demoUid,
    phone: isDemoAdmin ? null : "+91 98120 45678",
    email: isDemoAdmin ? "admin@dhanvera.in" : "owner@dhanvera.in",
    displayName: isDemoAdmin ? "Dhanvera Admin" : "Demo Business Owner",
    role: isDemoAdmin ? "admin" : "owner",
    preferredUiLanguage: "en",
    createdAt: ts,
    updatedAt: ts,
  };
  await upsertUser(fallbackUser);

  return {
    uid: fallbackUser.uid,
    role: fallbackUser.role,
    user: fallbackUser,
    mode: "local_preview",
  };
}
