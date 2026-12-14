import { NextResponse } from "next/server";
import { isFirebaseClientConfigured } from "@/config/env";
import { isFirebaseAdminConfigured } from "@/server/firebase-admin";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "dhanvera-sites",
    phase: 1,
    authMode:
      isFirebaseAdminConfigured() && isFirebaseClientConfigured()
        ? "firebase"
        : "local_preview",
    timestamp: new Date().toISOString(),
  });
}
