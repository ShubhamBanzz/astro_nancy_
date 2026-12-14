import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordWhatsappJoin } from "@/server/consultation-store";

const WhatsappJoinSchema = z.object({
  name: z.string().trim().max(100).optional().default(""),
  whatsappNumber: z.string().trim().max(22).optional().default(""),
  audienceTrack: z.string().trim().max(60).optional().default("corporate_professional"),
  source: z
    .enum(["circle_card", "floating_button", "intake_post_submit", "hero_cta"])
    .optional()
    .default("circle_card"),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = WhatsappJoinSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid WhatsApp request payload." },
      { status: 400 }
    );
  }

  const result = await recordWhatsappJoin(parsed.data);
  return NextResponse.json(
    {
      ok: true,
      joinId: result.log.id,
      whatsappUrl: result.whatsappUrl,
    },
    { status: 201 }
  );
}
