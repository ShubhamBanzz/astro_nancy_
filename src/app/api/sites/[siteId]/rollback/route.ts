import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/server/auth";
import {
  getSiteById,
  listSiteBriefVersions,
  rollbackSiteBrief,
} from "@/server/db";

const RollbackBodySchema = z.object({
  version: z.number().int().min(1),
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
  const site = await getSiteById(siteId);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  if (site.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = RollbackBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid version number" }, { status: 400 });
  }

  const rolled = await rollbackSiteBrief(siteId, parsed.data.version);
  if (!rolled) {
    return NextResponse.json(
      { error: `Version v${parsed.data.version} not found` },
      { status: 404 }
    );
  }

  const versions = await listSiteBriefVersions(siteId);

  return NextResponse.json({
    site: rolled.site,
    briefDoc: rolled.briefDoc,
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
