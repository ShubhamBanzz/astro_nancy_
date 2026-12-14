import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/server/auth";
import {
  getActiveSiteBrief,
  listSiteBriefVersions,
  saveSiteBriefVersion,
} from "@/server/db";
import { SiteBriefSchema, TemplateIdSchema } from "@/types/models";

const SwitchTemplateSchema = z.object({
  templateId: TemplateIdSchema,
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
  const parsed = SwitchTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid templateId" }, { status: 400 });
  }

  const updatedBrief = SiteBriefSchema.parse({
    ...active.briefDoc.brief,
    templateId: parsed.data.templateId,
  });

  const saved = await saveSiteBriefVersion({
    siteId: active.site.id,
    businessId: active.site.businessId,
    ownerId: active.site.ownerId,
    brief: updatedBrief,
    changeRequest: `Switched template to ${parsed.data.templateId}`,
    createdBy: ctx.role === "admin" ? "admin" : "owner_chat",
  });

  const versions = await listSiteBriefVersions(siteId);

  return NextResponse.json({
    site: saved.site,
    briefDoc: saved.briefDoc,
    versions: versions.map((v) => ({
      id: v.id,
      version: v.version,
      templateId: v.brief.templateId,
      changeRequest: v.changeRequest || null,
      createdBy: v.createdBy,
      createdAt: v.createdAt,
    })),
  });
}
