import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/server/auth";
import {
  getActiveSiteBrief,
  listSiteBriefVersions,
  saveSiteBriefVersion,
} from "@/server/db";
import { generateWelcomeVideoWithVeo } from "@/server/video-generator";
import { SiteBriefSchema } from "@/types/models";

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

  const videoSection = active.briefDoc.brief.sections.find(
    (s) => s.type === "video_welcome"
  );
  const veoPrompt =
    typeof videoSection?.content.veoPrompt === "string"
      ? videoSection.content.veoPrompt
      : `Cinematic 16:9 commercial showcase of ${active.site.businessName}, clean modern facility, warm lighting, no text.`;

  try {
    const result = await generateWelcomeVideoWithVeo({
      uid: active.site.ownerId,
      siteId: active.site.id,
      businessId: active.site.businessId,
      veoPrompt,
    });

    if (result.videoUrl) {
      const updatedBrief = SiteBriefSchema.parse({
        ...active.briefDoc.brief,
        sections: active.briefDoc.brief.sections.map((s) =>
          s.type === "video_welcome"
            ? {
                ...s,
                content: {
                  ...s.content,
                  videoUrl: result.videoUrl,
                },
              }
            : s
        ),
      });

      const saved = await saveSiteBriefVersion({
        siteId: active.site.id,
        businessId: active.site.businessId,
        ownerId: active.site.ownerId,
        brief: updatedBrief,
        changeRequest: "Generated Google Veo welcome video",
        createdBy: ctx.role === "admin" ? "admin" : "owner_chat",
      });
      const versions = await listSiteBriefVersions(siteId);

      return NextResponse.json({
        ...result,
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

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to generate Veo video",
      },
      { status: 500 }
    );
  }
}
