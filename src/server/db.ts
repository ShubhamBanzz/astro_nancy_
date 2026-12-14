import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  BusinessDoc,
  DomainDoc,
  EnquiryDoc,
  JobDoc,
  OrderDoc,
  SiteBrief,
  SiteBriefDoc,
  SiteDoc,
  SurveyData,
  SurveyDoc,
  UiLanguage,
  UserDoc,
} from "@/types/models";
import { getAdminDb, isFirebaseAdminConfigured } from "./firebase-admin";

export interface LocalDatabaseSnapshot {
  users: Record<string, UserDoc>;
  businesses: Record<string, BusinessDoc>;
  surveys: Record<string, SurveyDoc>;
  siteBriefs: Record<string, SiteBriefDoc>;
  sites: Record<string, SiteDoc>;
  orders: Record<string, OrderDoc>;
  domains: Record<string, DomainDoc>;
  enquiries: Record<string, EnquiryDoc>;
  jobs: Record<string, JobDoc>;
  aiRateLimits?: Record<string, number[]>;
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".dhanvera-local-db.json");

function emptyLocalDb(): LocalDatabaseSnapshot {
  return {
    users: {},
    businesses: {},
    surveys: {},
    siteBriefs: {},
    sites: {},
    orders: {},
    domains: {},
    enquiries: {},
    jobs: {},
    aiRateLimits: {},
  };
}

function readLocalDb(): LocalDatabaseSnapshot {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      return emptyLocalDb();
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseSnapshot>;
    return {
      ...emptyLocalDb(),
      ...parsed,
    };
  } catch {
    return emptyLocalDb();
  }
}

function writeLocalDb(snapshot: LocalDatabaseSnapshot): void {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(snapshot, null, 2), "utf8");
}

export function slugifyBusinessName(name: string, suffix?: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const cleanBase = base || "business";
  const shortId = suffix || crypto.randomBytes(2).toString("hex");
  return `${cleanBase}-${shortId}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export interface SurveyWithSite {
  survey: SurveyDoc;
  site: SiteDoc | null;
  business: BusinessDoc | null;
}

export async function upsertUser(user: UserDoc): Promise<UserDoc> {
  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    await db.collection("users").doc(user.uid).set(user, { merge: true });
    return user;
  }
  const db = readLocalDb();
  const existing = db.users[user.uid];
  const merged: UserDoc = existing
    ? {
        ...existing,
        ...user,
        createdAt: existing.createdAt,
        updatedAt: nowIso(),
      }
    : user;
  db.users[user.uid] = merged;
  writeLocalDb(db);
  return merged;
}

export async function getUserById(uid: string): Promise<UserDoc | null> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb().collection("users").doc(uid).get();
    return snap.exists ? (snap.data() as UserDoc) : null;
  }
  const db = readLocalDb();
  return db.users[uid] || null;
}

export async function updateUserLanguage(
  uid: string,
  preferredUiLanguage: UiLanguage
): Promise<void> {
  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("users").doc(uid).set(
      { preferredUiLanguage, updatedAt: nowIso() },
      { merge: true }
    );
    return;
  }
  const db = readLocalDb();
  if (db.users[uid]) {
    db.users[uid] = {
      ...db.users[uid],
      preferredUiLanguage,
      updatedAt: nowIso(),
    };
    writeLocalDb(db);
  }
}

export async function listSurveysForOwner(
  ownerId: string,
  isAdmin: boolean
): Promise<SurveyWithSite[]> {
  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    const baseQuery = isAdmin
      ? db.collection("surveys").orderBy("updatedAt", "desc").limit(50)
      : db
          .collection("surveys")
          .where("ownerId", "==", ownerId)
          .orderBy("updatedAt", "desc")
          .limit(50);

    const snap = await baseQuery.get();
    const results: SurveyWithSite[] = [];
    for (const doc of snap.docs) {
      const survey = doc.data() as SurveyDoc;
      const [siteSnap, bizSnap] = await Promise.all([
        db.collection("sites").doc(survey.siteId).get(),
        db.collection("businesses").doc(survey.businessId).get(),
      ]);
      results.push({
        survey,
        site: siteSnap.exists ? (siteSnap.data() as SiteDoc) : null,
        business: bizSnap.exists ? (bizSnap.data() as BusinessDoc) : null,
      });
    }
    return results;
  }

  const db = readLocalDb();
  const surveys = Object.values(db.surveys)
    .filter((s) => isAdmin || s.ownerId === ownerId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return surveys.map((survey) => ({
    survey,
    site: db.sites[survey.siteId] || null,
    business: db.businesses[survey.businessId] || null,
  }));
}

export async function getSurveyBundle(
  surveyId: string
): Promise<SurveyWithSite | null> {
  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    const snap = await db.collection("surveys").doc(surveyId).get();
    if (!snap.exists) return null;
    const survey = snap.data() as SurveyDoc;
    const [siteSnap, bizSnap] = await Promise.all([
      db.collection("sites").doc(survey.siteId).get(),
      db.collection("businesses").doc(survey.businessId).get(),
    ]);
    return {
      survey,
      site: siteSnap.exists ? (siteSnap.data() as SiteDoc) : null,
      business: bizSnap.exists ? (bizSnap.data() as BusinessDoc) : null,
    };
  }

  const db = readLocalDb();
  const survey = db.surveys[surveyId];
  if (!survey) return null;
  return {
    survey,
    site: db.sites[survey.siteId] || null,
    business: db.businesses[survey.businessId] || null,
  };
}

export async function createSurveyBundle(params: {
  ownerId: string;
  initialData: SurveyData;
  status?: "in_progress" | "submitted";
  currentStep?: number;
  completedSteps?: number[];
  fixedIds?: {
    businessId: string;
    surveyId: string;
    siteId: string;
    slug: string;
  };
}): Promise<SurveyWithSite> {
  const ts = nowIso();
  const businessId = params.fixedIds?.businessId || `biz_${crypto.randomUUID().slice(0, 12)}`;
  const surveyId = params.fixedIds?.surveyId || `srv_${crypto.randomUUID().slice(0, 12)}`;
  const siteId = params.fixedIds?.siteId || `site_${crypto.randomUUID().slice(0, 12)}`;
  const bizName = params.initialData.businessName.trim() || "Untitled Business";
  const slug = params.fixedIds?.slug || slugifyBusinessName(bizName);

  const business: BusinessDoc = {
    id: businessId,
    ownerId: params.ownerId,
    name: bizName,
    ownerName: params.initialData.ownerName.trim(),
    type: params.initialData.businessType,
    city: params.initialData.city.trim(),
    createdAt: ts,
    updatedAt: ts,
  };

  const site: SiteDoc = {
    id: siteId,
    businessId,
    ownerId: params.ownerId,
    slug,
    businessName: bizName,
    customDomain: null,
    status: "draft",
    activeBriefVersion: null,
    adminApproved: false,
    autoApprove: false,
    createdAt: ts,
    updatedAt: ts,
  };

  const survey: SurveyDoc = {
    id: surveyId,
    businessId,
    ownerId: params.ownerId,
    siteId,
    currentStep: params.currentStep ?? 1,
    completedSteps: params.completedSteps ?? [],
    status: params.status ?? "in_progress",
    data: params.initialData,
    lastSavedAt: ts,
    createdAt: ts,
    updatedAt: ts,
  };

  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    const batch = db.batch();
    batch.set(db.collection("businesses").doc(businessId), business);
    batch.set(db.collection("sites").doc(siteId), site);
    batch.set(db.collection("surveys").doc(surveyId), survey);
    await batch.commit();
  } else {
    const db = readLocalDb();
    db.businesses[businessId] = business;
    db.sites[siteId] = site;
    db.surveys[surveyId] = survey;
    writeLocalDb(db);
  }

  return { survey, site, business };
}

export async function updateSurveyProgress(params: {
  surveyId: string;
  data: SurveyData;
  currentStep: number;
  completedSteps: number[];
  status?: "in_progress" | "submitted";
}): Promise<SurveyWithSite | null> {
  const existing = await getSurveyBundle(params.surveyId);
  if (!existing) return null;

  const ts = nowIso();
  const bizName = params.data.businessName.trim() || existing.business?.name || "Untitled Business";

  const updatedSurvey: SurveyDoc = {
    ...existing.survey,
    currentStep: params.currentStep,
    completedSteps: Array.from(new Set(params.completedSteps)).sort((a, b) => a - b),
    status: params.status ?? existing.survey.status,
    data: params.data,
    lastSavedAt: ts,
    updatedAt: ts,
  };

  const updatedBusiness: BusinessDoc = {
    ...(existing.business || {
      id: existing.survey.businessId,
      ownerId: existing.survey.ownerId,
      createdAt: ts,
    }),
    name: bizName,
    ownerName: params.data.ownerName.trim(),
    type: params.data.businessType,
    city: params.data.city.trim(),
    updatedAt: ts,
  };

  const updatedSite: SiteDoc | null = existing.site
    ? {
        ...existing.site,
        businessName: bizName,
        updatedAt: ts,
      }
    : null;

  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    const batch = db.batch();
    batch.set(db.collection("surveys").doc(updatedSurvey.id), updatedSurvey);
    batch.set(db.collection("businesses").doc(updatedBusiness.id), updatedBusiness);
    if (updatedSite) {
      batch.set(db.collection("sites").doc(updatedSite.id), updatedSite);
    }
    await batch.commit();
  } else {
    const db = readLocalDb();
    db.surveys[updatedSurvey.id] = updatedSurvey;
    db.businesses[updatedBusiness.id] = updatedBusiness;
    if (updatedSite) {
      db.sites[updatedSite.id] = updatedSite;
    }
    writeLocalDb(db);
  }

  return {
    survey: updatedSurvey,
    site: updatedSite,
    business: updatedBusiness,
  };
}

export async function recordJob(job: Omit<JobDoc, "id">): Promise<JobDoc> {
  const fullJob: JobDoc = {
    id: `job_${crypto.randomUUID().slice(0, 12)}`,
    ...job,
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("jobs").doc(fullJob.id).set(fullJob);
    return fullJob;
  }

  const db = readLocalDb();
  db.jobs[fullJob.id] = fullJob;
  writeLocalDb(db);
  return fullJob;
}

// ============================================================================
// Phase 2 Repository Functions (Sites, Versioned SiteBriefs, Enquiries, Limits)
// ============================================================================

export async function getSiteById(siteId: string): Promise<SiteDoc | null> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb().collection("sites").doc(siteId).get();
    return snap.exists ? (snap.data() as SiteDoc) : null;
  }
  const db = readLocalDb();
  return db.sites[siteId] || null;
}

export async function getSiteBySlug(slug: string): Promise<SiteDoc | null> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb()
      .collection("sites")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    return snap.empty ? null : (snap.docs[0]!.data() as SiteDoc);
  }
  const db = readLocalDb();
  return Object.values(db.sites).find((s) => s.slug === slug) || null;
}

export async function getSurveyBySiteId(siteId: string): Promise<SurveyDoc | null> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb()
      .collection("surveys")
      .where("siteId", "==", siteId)
      .limit(1)
      .get();
    return snap.empty ? null : (snap.docs[0]!.data() as SurveyDoc);
  }
  const db = readLocalDb();
  return Object.values(db.surveys).find((s) => s.siteId === siteId) || null;
}

export async function listSiteBriefVersions(siteId: string): Promise<SiteBriefDoc[]> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb()
      .collection("siteBriefs")
      .where("siteId", "==", siteId)
      .orderBy("version", "desc")
      .limit(30)
      .get();
    return snap.docs.map((d) => d.data() as SiteBriefDoc);
  }
  const db = readLocalDb();
  return Object.values(db.siteBriefs)
    .filter((b) => b.siteId === siteId)
    .sort((a, b) => b.version - a.version);
}

export async function getActiveSiteBrief(siteId: string): Promise<{
  site: SiteDoc;
  briefDoc: SiteBriefDoc | null;
} | null> {
  const site = await getSiteById(siteId);
  if (!site) return null;
  const versions = await listSiteBriefVersions(siteId);
  const active =
    site.activeBriefVersion != null
      ? versions.find((v) => v.version === site.activeBriefVersion) || versions[0] || null
      : versions[0] || null;
  return { site, briefDoc: active };
}

export async function saveSiteBriefVersion(params: {
  siteId: string;
  businessId: string;
  ownerId: string;
  brief: SiteBrief;
  changeRequest?: string;
  createdBy: "system" | "owner_chat" | "admin";
}): Promise<{ site: SiteDoc; briefDoc: SiteBriefDoc }> {
  const existingVersions = await listSiteBriefVersions(params.siteId);
  const nextVersion =
    existingVersions.length > 0
      ? Math.max(...existingVersions.map((v) => v.version)) + 1
      : 1;
  const ts = nowIso();
  const briefId = `brief_${params.siteId}_v${nextVersion}`;

  const briefDoc: SiteBriefDoc = {
    id: briefId,
    siteId: params.siteId,
    businessId: params.businessId,
    ownerId: params.ownerId,
    version: nextVersion,
    brief: params.brief,
    changeRequest: params.changeRequest,
    createdBy: params.createdBy,
    createdAt: ts,
  };

  const existingSite = await getSiteById(params.siteId);
  if (!existingSite) {
    throw new Error(`Site ${params.siteId} not found`);
  }

  const nextStatus =
    existingSite.status === "draft" || existingSite.status === "failed"
      ? "preview"
      : existingSite.status;

  const updatedSite: SiteDoc = {
    ...existingSite,
    status: nextStatus,
    activeBriefVersion: nextVersion,
    manualReviewRequired: false,
    updatedAt: ts,
  };

  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    const batch = db.batch();
    batch.set(db.collection("siteBriefs").doc(briefId), briefDoc);
    batch.set(db.collection("sites").doc(updatedSite.id), updatedSite);
    await batch.commit();
  } else {
    const db = readLocalDb();
    db.siteBriefs[briefId] = briefDoc;
    db.sites[updatedSite.id] = updatedSite;
    writeLocalDb(db);
  }

  return { site: updatedSite, briefDoc };
}

export async function rollbackSiteBrief(
  siteId: string,
  targetVersion: number
): Promise<{ site: SiteDoc; briefDoc: SiteBriefDoc } | null> {
  const site = await getSiteById(siteId);
  if (!site) return null;
  const versions = await listSiteBriefVersions(siteId);
  const target = versions.find((v) => v.version === targetVersion);
  if (!target) return null;

  const updatedSite: SiteDoc = {
    ...site,
    activeBriefVersion: targetVersion,
    updatedAt: nowIso(),
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("sites").doc(siteId).set(updatedSite);
  } else {
    const db = readLocalDb();
    db.sites[siteId] = updatedSite;
    writeLocalDb(db);
  }

  return { site: updatedSite, briefDoc: target };
}

export async function flagSiteForManualReview(
  siteId: string,
  reason: string
): Promise<void> {
  const site = await getSiteById(siteId);
  if (!site) return;

  const updatedSite: SiteDoc = {
    ...site,
    status: site.activeBriefVersion ? site.status : "failed",
    manualReviewRequired: true,
    updatedAt: nowIso(),
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("sites").doc(siteId).set(updatedSite);
  } else {
    const db = readLocalDb();
    db.sites[siteId] = updatedSite;
    writeLocalDb(db);
  }

  await recordJob({
    siteId: site.id,
    businessId: site.businessId,
    ownerId: site.ownerId,
    step: "brief_generate",
    status: "failed",
    attempt: 2,
    startedAt: nowIso(),
    finishedAt: nowIso(),
    error: reason,
    metadata: { manualReviewRequired: true },
  });
}

export async function createEnquiryAndNotify(params: {
  siteId: string;
  businessId: string;
  ownerId: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  source: "website_form" | "whatsapp_click";
}): Promise<EnquiryDoc> {
  const ts = nowIso();
  const enquiry: EnquiryDoc = {
    id: `enq_${crypto.randomUUID().slice(0, 12)}`,
    ...params,
    createdAt: ts,
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("enquiries").doc(enquiry.id).set(enquiry);
  } else {
    const db = readLocalDb();
    db.enquiries[enquiry.id] = enquiry;
    writeLocalDb(db);
  }

  // Record owner notification job (email/WhatsApp delivery wired in Phase 3)
  await recordJob({
    siteId: params.siteId,
    businessId: params.businessId,
    ownerId: params.ownerId,
    step: "enquiry_notify",
    status: "succeeded",
    attempt: 1,
    startedAt: ts,
    finishedAt: ts,
    error: null,
    metadata: {
      enquiryId: enquiry.id,
      customerName: params.name,
      customerPhone: params.phone,
      deliveryChannel: "logged_for_owner_dashboard",
    },
  });

  return enquiry;
}

export async function listEnquiriesForSite(siteId: string): Promise<EnquiryDoc[]> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb()
      .collection("enquiries")
      .where("siteId", "==", siteId)
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();
    return snap.docs.map((d) => d.data() as EnquiryDoc);
  }
  const db = readLocalDb();
  return Object.values(db.enquiries)
    .filter((e) => e.siteId === siteId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listSitesForSitemap(): Promise<SiteDoc[]> {
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb()
      .collection("sites")
      .where("status", "in", ["preview", "approved", "paid", "domain_pending", "live"])
      .limit(500)
      .get();
    return snap.docs.map((d) => d.data() as SiteDoc);
  }
  const db = readLocalDb();
  return Object.values(db.sites).filter((s) =>
    ["preview", "approved", "paid", "domain_pending", "live"].includes(s.status)
  );
}

export async function checkAndConsumeAiRateLimit(
  uid: string,
  maxPerHour: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;

  if (isFirebaseAdminConfigured()) {
    const ref = getAdminDb().collection("aiRateLimits").doc(uid);
    return getAdminDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const timestamps = ((snap.data()?.timestamps as number[]) || []).filter(
        (t) => t > oneHourAgo
      );
      if (timestamps.length >= maxPerHour) {
        return { allowed: false, remaining: 0 };
      }
      const next = [...timestamps, now];
      tx.set(ref, { timestamps: next, updatedAt: nowIso() });
      return { allowed: true, remaining: maxPerHour - next.length };
    });
  }

  const db = readLocalDb();
  const limits = db.aiRateLimits || {};
  const recent = (limits[uid] || []).filter((t) => t > oneHourAgo);
  if (recent.length >= maxPerHour) {
    return { allowed: false, remaining: 0 };
  }
  limits[uid] = [...recent, now];
  db.aiRateLimits = limits;
  writeLocalDb(db);
  return { allowed: true, remaining: maxPerHour - limits[uid]!.length };
}
