import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { editSiteBriefFromChat } from "@/server/ai-generator";
import { authenticateRequest } from "@/server/auth";
import {
  getActiveSiteBrief,
  getSurveyBySiteId,
  listSiteBriefVersions,
  saveSiteBriefVersion,
} from "@/server/db";

const ChatEditBodySchema = z.object({
  changeRequest: z.string().trim().min(2).max(600),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ siteId: string }> }
) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { siteId } = await context.params;
  const active = await getActiveSiteBrief(siteId);
  if (!active || !active.briefDoc) {
    return NextResponse.json(
      { error: "Site or active SiteBrief not found" },
      { status: 404 }
    );
  }

  if (active.site.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ChatEditBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a clear change request (2–600 characters)." },
      { status: 400 }
    );
  }

  const surveyDoc = await getSurveyBySiteId(siteId);

  try {
    const { brief, aiMode } = await editSiteBriefFromChat({
      uid: active.site.ownerId,
      siteId: active.site.id,
      businessId: active.site.businessId,
      currentBrief: active.briefDoc.brief,
      survey: surveyDoc?.data || null,
      changeRequest: parsed.data.changeRequest,
    });

    const saved = await saveSiteBriefVersion({
      siteId: active.site.id,
      businessId: active.site.businessId,
      ownerId: active.site.ownerId,
      brief,
      changeRequest: parsed.data.changeRequest,
      createdBy: ctx.role === "admin" ? "admin" : "owner_chat",
    });

    const versions = await listSiteBriefVersions(siteId);

    return NextResponse.json({
      site: saved.site,
      briefDoc: saved.briefDoc,
      aiMode,
      versions: versions.map((v) => ({
        id: v.id,
        version: v.version,
        templateId: v.brief.templateId,
        changeRequest: v.changeRequest || null,
        createdBy: v.createdBy,
        createdAt: v.createdAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not apply chat edit",
      },
      { status: 500 }
    );
  }
}
