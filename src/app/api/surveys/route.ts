import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createEmptySurveyData,
  SEED_SURVEY_SHREE_GANESH_STEEL,
} from "@/lib/survey-options";
import { authenticateRequest } from "@/server/auth";
import {
  createSurveyBundle,
  getSurveyBundle,
  listSurveysForOwner,
  nowIso,
  recordJob,
} from "@/server/db";
import { SurveyDataSchema } from "@/types/models";

const CreateSurveySchema = z.object({
  mode: z.enum(["blank", "seed"]).optional().default("blank"),
  initialData: SurveyDataSchema.optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await listSurveysForOwner(ctx.uid, ctx.role === "admin");
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = CreateSurveySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid survey creation payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (parsed.data.mode === "seed") {
    const seedSurveyId = `srv_seed_${ctx.uid.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`;
    const existing = await getSurveyBundle(seedSurveyId);
    if (existing) {
      return NextResponse.json({ item: existing, seeded: true });
    }

    const bundle = await createSurveyBundle({
      ownerId: ctx.uid,
      initialData: SEED_SURVEY_SHREE_GANESH_STEEL,
      status: "in_progress",
      currentStep: 11,
      completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      fixedIds: {
        businessId: `biz_seed_${ctx.uid.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
        surveyId: seedSurveyId,
        siteId: `site_seed_${ctx.uid.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
        slug: "shree-ganesh-steel-hisar",
      },
    });

    await recordJob({
      siteId: bundle.site!.id,
      businessId: bundle.business!.id,
      ownerId: ctx.uid,
      step: "survey_submit",
      status: "succeeded",
      attempt: 1,
      startedAt: nowIso(),
      finishedAt: nowIso(),
      error: null,
      metadata: { seeded: true, businessName: "Shree Ganesh Steel Traders, Hisar" },
    });

    return NextResponse.json({ item: bundle, seeded: true }, { status: 201 });
  }

  const initialData = parsed.data.initialData || createEmptySurveyData();
  const bundle = await createSurveyBundle({
    ownerId: ctx.uid,
    initialData,
  });

  return NextResponse.json({ item: bundle }, { status: 201 });
}
