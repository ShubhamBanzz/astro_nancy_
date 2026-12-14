import { SEED_SURVEY_SHREE_GANESH_STEEL } from "../lib/survey-options";
import { generateSiteBriefAndCopy } from "../server/ai-generator";
import {
  createSurveyBundle,
  getActiveSiteBrief,
  getSurveyBundle,
  nowIso,
  recordJob,
  saveSiteBriefVersion,
  upsertUser,
} from "../server/db";

async function main() {
  const ownerId = process.env.SEED_OWNER_UID || "demo-owner-1";
  const ts = nowIso();

  await upsertUser({
    uid: ownerId,
    phone: "+91 98120 45678",
    email: "rajesh@shreeganeshsteel.in",
    displayName: "Rajesh Bansal",
    role: "owner",
    preferredUiLanguage: "en",
    createdAt: ts,
    updatedAt: ts,
  });

  const cleanUid = ownerId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
  const surveyId = `srv_seed_${cleanUid}`;
  const siteId = `site_seed_${cleanUid}`;
  const businessId = `biz_seed_${cleanUid}`;
  const slug = "shree-ganesh-steel-hisar";

  let bundle = await getSurveyBundle(surveyId);

  if (!bundle) {
    bundle = await createSurveyBundle({
      ownerId,
      initialData: SEED_SURVEY_SHREE_GANESH_STEEL,
      status: "submitted",
      currentStep: 11,
      completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      fixedIds: {
        businessId,
        surveyId,
        siteId,
        slug,
      },
    });

    await recordJob({
      siteId,
      businessId,
      ownerId,
      step: "survey_submit",
      status: "succeeded",
      attempt: 1,
      startedAt: ts,
      finishedAt: ts,
      error: null,
      metadata: { seeded: true, businessName: "Shree Ganesh Steel Traders, Hisar" },
    });
  }

  const active = await getActiveSiteBrief(siteId);
  const hasRetentionSections = Boolean(
    active?.briefDoc?.brief.sections.some((s) => s.type === "video_welcome") &&
      active?.briefDoc?.brief.sections.some((s) => s.type === "how_it_works") &&
      active?.briefDoc?.brief.sections.some((s) => s.type === "faq")
  );
  if (!active?.briefDoc || !hasRetentionSections) {
    const { brief } = await generateSiteBriefAndCopy({
      uid: ownerId,
      siteId,
      businessId,
      slug,
      survey: SEED_SURVEY_SHREE_GANESH_STEEL,
    });

    await saveSiteBriefVersion({
      siteId,
      businessId,
      ownerId,
      brief,
      changeRequest: active?.briefDoc
        ? "Upgraded seed SiteBrief with 30s welcome video & retention sections"
        : "Initial AI brief & copywriting generation (Seed)",
      createdBy: "system",
    });
  }

  console.log(
    `Seed ready for "Shree Ganesh Steel Traders, Hisar" -> preview at /s/${slug}`
  );
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
