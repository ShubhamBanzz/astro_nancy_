import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/server/auth";
import {
  createEnquiryAndNotify,
  getSiteById,
  listEnquiriesForSite,
} from "@/server/db";

const CreateEnquirySchema = z.object({
  siteId: z.string().min(1),
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(7, "Phone number is required").max(25),
  email: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(1, "Message is required").max(2000),
  source: z.enum(["website_form", "whatsapp_click"]).optional().default("website_form"),
});

export async function GET(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const siteId = req.nextUrl.searchParams.get("siteId")?.trim();
  if (!siteId) {
    return NextResponse.json({ error: "siteId is required" }, { status: 400 });
  }

  const site = await getSiteById(siteId);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  if (site.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await listEnquiriesForSite(siteId);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = CreateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter your name, phone number, and message.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const site = await getSiteById(parsed.data.siteId);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const enquiry = await createEnquiryAndNotify({
    siteId: site.id,
    businessId: site.businessId,
    ownerId: site.ownerId,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || "",
    message: parsed.data.message,
    source: parsed.data.source,
  });

  return NextResponse.json({ ok: true, enquiryId: enquiry.id }, { status: 201 });
}
