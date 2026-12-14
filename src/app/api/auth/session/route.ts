import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest, DEMO_SESSION_COOKIE } from "@/server/auth";
import { nowIso, updateUserLanguage, upsertUser } from "@/server/db";
import { isFirebaseAdminConfigured } from "@/server/firebase-admin";
import { UiLanguageSchema } from "@/types/models";

const DemoLoginBodySchema = z.object({
  action: z.enum(["demo_login", "demo_logout", "set_language"]),
  role: z.enum(["owner", "admin"]).optional(),
  preferredUiLanguage: UiLanguageSchema.optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json(
      {
        authenticated: false,
        mode: isFirebaseAdminConfigured() ? "firebase" : "local_preview",
        user: null,
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    mode: ctx.mode,
    user: ctx.user,
  });
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = DemoLoginBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { action, role, preferredUiLanguage } = parsed.data;

  if (action === "set_language") {
    const ctx = await authenticateRequest(req);
    if (!ctx) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!preferredUiLanguage) {
      return NextResponse.json({ error: "preferredUiLanguage is required" }, { status: 400 });
    }
    await updateUserLanguage(ctx.uid, preferredUiLanguage);
    return NextResponse.json({ ok: true, preferredUiLanguage });
  }

  if (action === "demo_logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(DEMO_SESSION_COOKIE);
    return res;
  }

  // demo_login is strictly blocked when real Firebase Admin is configured
  if (isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Demo login is disabled when Firebase Auth is configured." },
      { status: 403 }
    );
  }

  const demoUid = role === "admin" ? "demo-admin-1" : "demo-owner-1";
  const ts = nowIso();
  const user = await upsertUser({
    uid: demoUid,
    phone: role === "admin" ? null : "+91 98120 45678",
    email: role === "admin" ? "admin@dhanvera.in" : "rajesh@shreeganeshsteel.in",
    displayName: role === "admin" ? "Dhanvera Admin" : "Rajesh Bansal",
    role: role === "admin" ? "admin" : "owner",
    preferredUiLanguage: preferredUiLanguage || "en",
    createdAt: ts,
    updatedAt: ts,
  });

  const res = NextResponse.json({ authenticated: true, mode: "local_preview", user });
  res.cookies.set(DEMO_SESSION_COOKIE, demoUid, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
