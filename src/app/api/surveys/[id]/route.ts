import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/server/auth";
import {
  getSurveyBundle,
  nowIso,
  recordJob,
  updateSurveyProgress,
} from "@/server/db";
import { CompleteSurveySubmissionSchema, SurveyDataSchema } from "@/types/models";

const PatchSurveySchema = z.object({
  currentStep: z.number().int().min(1).max(11),
  completedSteps: z.array(z.number().int().min(1).max(11)),
  data: SurveyDataSchema,
  submit: z.boolean().optional().default(false),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bundle = await getSurveyBundle(id);
  if (!bundle) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  if (bundle.survey.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ item: bundle });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getSurveyBundle(id);
  if (!existing) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  if (existing.survey.ownerId !== ctx.uid && ctx.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = PatchSurveySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid survey data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { currentStep, completedSteps, data, submit } = parsed.data;

  // Keep whatsapp synced if toggle is enabled
  const normalizedData = {
    ...data,
    whatsapp: data.whatsappSameAsPhone ? data.phone : data.whatsapp,
  };

  if (submit) {
    const completeCheck = CompleteSurveySubmissionSchema.safeParse(normalizedData);
    if (!completeCheck.success) {
      return NextResponse.json(
        {
          error: "Please fill all required fields before submitting.",
          details: completeCheck.error.flatten(),
        },
        { status: 400 }
      );
    }
  }

  const updated = await updateSurveyProgress({
    surveyId: id,
    data: normalizedData,
    currentStep,
    completedSteps,
    status: submit ? "submitted" : "in_progress",
  });

  if (submit && updated?.site && updated?.business) {
    await recordJob({
      siteId: updated.site.id,
      businessId: updated.business.id,
      ownerId: existing.survey.ownerId,
      step: "survey_submit",
      status: "succeeded",
      attempt: 1,
      startedAt: nowIso(),
      finishedAt: nowIso(),
      error: null,
      metadata: {
        productsCount: normalizedData.products.length,
        photosCount: normalizedData.photos.length,
        websiteLanguage: normalizedData.websiteLanguage,
      },
    });
  }

  return NextResponse.json({ item: updated });
}
