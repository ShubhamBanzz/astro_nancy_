import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { buildWhatsappCircleUrl, buildWhatsappUrl } from "@/config/consultation";
import { getAdminDb, isFirebaseAdminConfigured } from "./firebase-admin";
import { appendConsultationToSheet } from "./google-sheets";
import { saveClientRecordToGoogleStorage } from "./google-storage";
import type {
  ConsultationIntakeInput,
  StoredConsultationRecord,
  WhatsappJoinLog,
} from "@/types/consultation";

interface LocalConsultationDb {
  consultations: Record<string, StoredConsultationRecord>;
  whatsappJoins: WhatsappJoinLog[];
}

const LOCAL_CONSULTATION_DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), "pranagrid-consultations.json")
  : path.join(process.cwd(), ".pranagrid-consultations.json");

function readConsultationDb(): LocalConsultationDb {
  try {
    if (!fs.existsSync(LOCAL_CONSULTATION_DB_PATH)) {
      return { consultations: {}, whatsappJoins: [] };
    }
    const raw = fs.readFileSync(LOCAL_CONSULTATION_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalConsultationDb>;
    return {
      consultations: parsed.consultations || {},
      whatsappJoins: parsed.whatsappJoins || [],
    };
  } catch {
    return { consultations: {}, whatsappJoins: [] };
  }
}

function writeConsultationDb(data: LocalConsultationDb): void {
  fs.writeFileSync(
    LOCAL_CONSULTATION_DB_PATH,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

const TRACK_LABELS: Record<string, string> = {
  corporate_professional: "Corporate Employee / Manager",
  young_youth: "Young Professional (21-29)",
  founder_creator: "Founder / Builder",
  student_transition: "Early-Career / Exam Transition",
};

const FOCUS_LABELS: Record<string, string> = {
  career_plateau: "Career Plateau & Promotion Timing",
  burnout_focus: "Burnout, Overthinking & Focus",
  switch_startup: "Job Switch / Startup Risk Window",
  wfh_vastu: "WFH / Apartment Vastu Alignment",
  relationship_clarity: "Relationship & Life Direction",
};

const SESSION_LABELS: Record<string, string> = {
  kundali_career_strategy: "Kundali × Career Strategy",
  wfh_vastu_audit: "WFH & Rented Home Vastu Audit",
  life_skill_360_reset: "360° Kundali + Vastu + Life-Skills Reset",
};

export interface CreatedConsultationResult {
  record: StoredConsultationRecord;
  sheetSync: {
    synced: boolean;
    mode: string;
    csvPath: string;
    error?: string;
  };
}

export async function createConsultation(
  input: ConsultationIntakeInput
): Promise<CreatedConsultationResult> {
  const id = `cons_${crypto.randomBytes(5).toString("hex")}`;
  const createdAt = new Date().toISOString();

  const whatsappMessage = [
    `Namaste Dr. Nancy Bansal! I just submitted my consultation intake.`,
    `Ref ID: ${id}`,
    `Name: ${input.fullName}`,
    `Track: ${TRACK_LABELS[input.audienceTrack] || input.audienceTrack}`,
    `Focus: ${FOCUS_LABELS[input.challengeFocus] || input.challengeFocus}`,
    `Session: ${SESSION_LABELS[input.sessionType] || input.sessionType}`,
    input.birthDate
      ? `Birth Details: ${input.birthDate}${input.birthTime ? ` @ ${input.birthTime}` : ""}${input.birthPlace ? ` (${input.birthPlace})` : ""}`
      : `Birth Details: Will share during session`,
    input.attachments.length > 0
      ? `Uploaded Files: ${input.attachments.map((a) => a.name).join(", ")}`
      : null,
    `Goal: ${input.lifeSkillGoal.slice(0, 180)}`,
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappConsultationUrl = buildWhatsappUrl(whatsappMessage);
  const whatsappCircleUrl = buildWhatsappCircleUrl(
    TRACK_LABELS[input.audienceTrack]
  );

  const baseRecord = {
    id,
    fullName: input.fullName,
    whatsappNumber: input.whatsappNumber,
    email: input.email || "",
    city: input.city || "",
    audienceTrack: input.audienceTrack,
    challengeFocus: input.challengeFocus,
    sessionType: input.sessionType,
    livingSetup: input.livingSetup,
    birthDate: input.birthDate || "",
    birthTime: input.birthTime || "",
    birthPlace: input.birthPlace || "",
    lifeSkillGoal: input.lifeSkillGoal,
    diagnosticSummary: input.diagnosticSummary || "",
    attachments: input.attachments,
    joinWhatsappCircle: input.joinWhatsappCircle,
    consentToStore: input.consentToStore,
    whatsappConsultationUrl,
    whatsappCircleUrl,
    createdAt,
  };

  // Archive full client intake JSON directly in Google Cloud Storage (or local GCS vault)
  const storageMeta = await saveClientRecordToGoogleStorage(baseRecord);

  const fullRecord: StoredConsultationRecord = {
    ...baseRecord,
    ...storageMeta,
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("consultations").doc(id).set(fullRecord);
  } else {
    const db = readConsultationDb();
    db.consultations[id] = fullRecord;
    writeConsultationDb(db);
  }

  const sheetSync = await appendConsultationToSheet(fullRecord);

  return { record: fullRecord, sheetSync };
}

export async function getConsultationSummaryById(
  id: string
): Promise<{
  id: string;
  sessionType: string;
  storageProvider: string;
  storagePath: string;
  bucketName: string | null;
  gcsUri: string;
  whatsappConsultationUrl: string;
  whatsappCircleUrl: string;
  createdAt: string;
} | null> {
  let rec: StoredConsultationRecord | null = null;
  if (isFirebaseAdminConfigured()) {
    const snap = await getAdminDb().collection("consultations").doc(id).get();
    rec = snap.exists ? (snap.data() as StoredConsultationRecord) : null;
  } else {
    const db = readConsultationDb();
    rec = db.consultations[id] || null;
  }
  if (!rec) return null;
  return {
    id: rec.id,
    sessionType: rec.sessionType,
    storageProvider: rec.storageProvider,
    storagePath: rec.storagePath,
    bucketName: rec.bucketName,
    gcsUri: rec.gcsUri,
    whatsappConsultationUrl: rec.whatsappConsultationUrl,
    whatsappCircleUrl: rec.whatsappCircleUrl,
    createdAt: rec.createdAt,
  };
}

export async function getConsultationStats(): Promise<{
  totalConsultations: number;
  totalWhatsappJoins: number;
}> {
  if (isFirebaseAdminConfigured()) {
    const [consSnap, waSnap] = await Promise.all([
      getAdminDb().collection("consultations").count().get(),
      getAdminDb().collection("whatsappJoins").count().get(),
    ]);
    return {
      totalConsultations: consSnap.data().count,
      totalWhatsappJoins: waSnap.data().count,
    };
  }
  const db = readConsultationDb();
  return {
    totalConsultations: Object.keys(db.consultations).length,
    totalWhatsappJoins: db.whatsappJoins.length,
  };
}

export async function recordWhatsappJoin(params: {
  name?: string;
  whatsappNumber?: string;
  audienceTrack?: string;
  source: WhatsappJoinLog["source"];
}): Promise<{ log: WhatsappJoinLog; whatsappUrl: string }> {
  const log: WhatsappJoinLog = {
    id: `wa_${crypto.randomBytes(5).toString("hex")}`,
    name: params.name?.trim() || "Visitor",
    whatsappNumber: params.whatsappNumber?.trim() || "",
    audienceTrack: params.audienceTrack?.trim() || "corporate_professional",
    source: params.source,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseAdminConfigured()) {
    await getAdminDb().collection("whatsappJoins").doc(log.id).set(log);
  } else {
    const db = readConsultationDb();
    db.whatsappJoins.push(log);
    writeConsultationDb(db);
  }

  const whatsappUrl = buildWhatsappCircleUrl(log.audienceTrack);
  return { log, whatsappUrl };
}
