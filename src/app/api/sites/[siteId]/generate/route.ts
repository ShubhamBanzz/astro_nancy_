import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/server/auth";
import { generateSiteBriefAndCopy } from "@/server/ai-generator";
import {
  getActiveSiteBrief,
  getSurveyBySiteId,
  listEnquiriesForSite,
  listSiteBriefVersions,
  saveSiteBriefVersion,
} from "@/server/db";
import { CompleteSurveySubmissionSchema } from "@/types/models";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ siteId: string }> }
) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { siteId } = await context.params;
  const active = await getActiveSiteBrief(siteId);
  if (!active) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  if (active.site.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [versions, enquiries] = await Promise.all([
    listSiteBriefVersions(siteId),
    listEnquiriesForSite(siteId),
  ]);

  return NextResponse.json({
    site: active.site,
    activeBrief: active.briefDoc,
    versions: versions.map((v) => ({
      id: v.id,
      version: v.version,
      templateId: v.brief.templateId,
      changeRequest: v.changeRequest || null,
      createdBy: v.createdBy,
      createdAt: v.createdAt,
    })),
    enquiries,
  });
}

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
  if (!active) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  if (active.site.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const surveyDoc = await getSurveyBySiteId(siteId);
  if (!surveyDoc) {
    return NextResponse.json(
      { error: "Survey not found for this site" },
      { status: 404 }
    );
  }

  const normalizedSurvey = {
    ...surveyDoc.data,
    whatsapp: surveyDoc.data.whatsappSameAsPhone
      ? surveyDoc.data.phone
      : surveyDoc.data.whatsapp,
    products: surveyDoc.data.products.filter((p) => p.name.trim().length > 0),
  };

  const check = CompleteSurveySubmissionSchema.safeParse(normalizedSurvey);
  if (!check.success) {
    return NextResponse.json(
      {
        error: "Please complete required survey fields before generating your site.",
        details: check.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const { brief, aiMode } = await generateSiteBriefAndCopy({
      uid: active.site.ownerId,
      siteId: active.site.id,
      businessId: active.site.businessId,
      slug: active.site.slug,
      survey: check.data,
    });

    const saved = await saveSiteBriefVersion({
      siteId: active.site.id,
      businessId: active.site.businessId,
      ownerId: active.site.ownerId,
      brief,
      changeRequest: "Initial AI brief & copywriting generation",
      createdBy: "system",
    });

    return NextResponse.json({
      site: saved.site,
      briefDoc: saved.briefDoc,
      aiMode,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to generate SiteBrief",
      },
      { status: 500 }
    );
  }
}
