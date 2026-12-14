"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CloudUpload,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { CONSULTATION_BRAND } from "@/config/consultation";
import type {
  AudienceTrack,
  ChallengeFocus,
  ClientAttachment,
  LivingSetup,
  SessionType,
} from "@/types/consultation";

export interface ConsultationPreFill {
  audienceTrack: AudienceTrack;
  challengeFocus: ChallengeFocus;
  sessionType: SessionType;
  diagnosticSummary: string;
}

interface SubmissionReceipt {
  consultationId: string;
  storageProvider: "google_cloud_storage" | "local_vault_fallback";
  storagePath: string;
  bucketName: string | null;
  gcsUri: string;
  sheetSync?: {
    synced: boolean;
    mode: string;
    csvPath: string;
    error?: string;
  };
  whatsappConsultationUrl: string;
  whatsappCircleUrl: string;
  createdAt: string;
}

export function ConsultationIntakeForm({
  prefill,
  storageStatusLabel,
}: {
  prefill: ConsultationPreFill | null;
  storageStatusLabel: {
    configured: boolean;
    bucketName: string | null;
  } | null;
}) {
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [audienceTrack, setAudienceTrack] = useState<AudienceTrack>(
    "corporate_professional"
  );
  const [challengeFocus, setChallengeFocus] =
    useState<ChallengeFocus>("career_plateau");
  const [sessionType, setSessionType] = useState<SessionType>(
    "kundali_career_strategy"
  );
  const [livingSetup, setLivingSetup] =
    useState<LivingSetup>("rented_apartment");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [lifeSkillGoal, setLifeSkillGoal] = useState("");
  const [diagnosticSummary, setDiagnosticSummary] = useState("");
  const [joinWhatsappCircle, setJoinWhatsappCircle] = useState(true);
  const [consentToStore, setConsentToStore] = useState(true);

  const [attachments, setAttachments] = useState<ClientAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setAudienceTrack(prefill.audienceTrack);
    setChallengeFocus(prefill.challengeFocus);
    setSessionType(prefill.sessionType);
    setDiagnosticSummary(prefill.diagnosticSummary);
  }, [prefill]);

  async function handleFileUpload(
    file: File,
    category: "kundali_chart" | "floor_plan"
  ) {
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);
      formData.append(
        "clientKey",
        whatsappNumber.replace(/\D/g, "") || fullName || "intake-draft"
      );

      const res = await fetch("/api/consultations/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed.");
      }
      setAttachments((prev) => [...prev, json.attachment as ClientAttachment]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload file."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          whatsappNumber,
          email,
          city,
          audienceTrack,
          challengeFocus,
          sessionType,
          livingSetup,
          birthDate,
          birthTime,
          birthPlace,
          lifeSkillGoal,
          diagnosticSummary,
          attachments,
          joinWhatsappCircle,
          consentToStore,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(
          json.error || "Please check all required intake fields."
        );
      }
      setReceipt(json as SubmissionReceipt);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-[2rem] border border-emerald-200 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          Profile Saved & Encrypted in Vault
        </div>

        <h3 className="font-serif mt-4 text-2xl font-bold text-stone-900 sm:text-3xl">
          You’re Ready for WhatsApp Onboarding
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Your Kundali birth details, life-skill goals, and uploaded documents are stored safely. Tap below to open WhatsApp with your reference ID pre-filled so we can confirm your 1:1 slot.
        </p>

        <div className="mt-5 space-y-2.5 rounded-2xl border border-stone-200 bg-[#FAF6F0] p-4 text-xs text-stone-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-stone-500">Reference ID</span>
            <span className="font-mono font-bold text-stone-900">
              {receipt.consultationId}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-stone-500">Storage Mode</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
              <Database className="h-3.5 w-3.5" />
              {receipt.storageProvider === "google_cloud_storage"
                ? `Google Cloud Storage (${receipt.bucketName})`
                : "Local GCS-Ready Vault (Set GCS_BUCKET_NAME for live cloud)"}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-stone-500">Archive Path</span>
            <span className="truncate font-mono text-[11px] text-stone-700">
              {receipt.storagePath}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-stone-500">Sheet Capture</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {receipt.sheetSync?.mode === "google_sheets_api" ||
              receipt.sheetSync?.mode === "google_apps_script_webhook"
                ? "Row Added to Google Sheet"
                : "Captured in Client Sheet (.csv)"}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={receipt.whatsappConsultationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1F7A4C] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/15 transition hover:bg-[#19643E]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Continue on WhatsApp</span>
          </a>

          <a
            href={receipt.whatsappCircleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
          >
            <span>Join Clarity Circle</span>
          </a>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setAttachments([]);
              setLifeSkillGoal("");
            }}
            className="text-xs font-semibold text-stone-500 underline underline-offset-4 hover:text-stone-800"
          >
            Submit another consultation request
          </button>

          <a
            href="/api/consultations/export"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:underline"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Client Sheet (.csv)</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
        <div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">
            Book Your 1:1 Consultation
          </h3>
          <p className="mt-1 text-xs text-stone-500">
            Takes 90 seconds · Synced to Sheet & Google Storage · Instant WhatsApp link
          </p>
          {CONSULTATION_BRAND.googleFormUrl && (
            <a
              href={CONSULTATION_BRAND.googleFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 underline underline-offset-2"
            >
              <span>Prefer filling via Google Form? Open here</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <Database className="h-3.5 w-3.5" />
          <span>
            {storageStatusLabel?.configured
              ? `Google Storage: ${storageStatusLabel.bucketName}`
              : "Google Storage Ready"}
          </span>
        </div>
      </div>

      {diagnosticSummary && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs font-medium text-amber-950">
          Pre-filled from your Clarity Preview: <span className="font-semibold">{diagnosticSummary}</span>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-stone-700">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Rohan Deshmukh"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            Work or Personal Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rohan@company.com"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            Current City / Timezone
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Bengaluru / Mumbai / Remote"
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            Your Profile Track
          </label>
          <select
            value={audienceTrack}
            onChange={(e) => setAudienceTrack(e.target.value as AudienceTrack)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          >
            <option value="corporate_professional">Corporate Employee / Lead</option>
            <option value="young_youth">Young Professional (21–29)</option>
            <option value="founder_creator">Founder / Creator</option>
            <option value="student_transition">Exam / Career Pivot</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            Consultation Format
          </label>
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value as SessionType)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          >
            <option value="kundali_career_strategy">
              Kundali × Career Strategy
            </option>
            <option value="wfh_vastu_audit">
              WFH & Apartment Vastu Audit
            </option>
            <option value="life_skill_360_reset">
              360° Kundali + Vastu + Life-Skills Reset
            </option>
          </select>
        </div>
      </div>

      {/* Birth Details for Kundali (optional if Vastu-only) */}
      <div className="mt-5 rounded-2xl border border-stone-200/80 bg-[#FAF6F0]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-stone-700 uppercase">
            Birth Chart Details (Optional for Vastu-Only)
          </span>
          <span className="text-[11px] text-stone-500">
            Used strictly for chart calculation
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-semibold text-stone-600">
              Date of Birth
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-stone-600">
              Time of Birth
            </label>
            <input
              type="time"
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-stone-600">
              Birth City
            </label>
            <input
              type="text"
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
              placeholder="e.g., Pune, MH"
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 outline-none focus:border-amber-600"
            />
          </div>
        </div>
      </div>

      {/* Living Setup + Primary Focus */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-stone-700">
            Primary Modern Challenge
          </label>
          <select
            value={challengeFocus}
            onChange={(e) => setChallengeFocus(e.target.value as ChallengeFocus)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          >
            <option value="career_plateau">Career Plateau & Promotion Timing</option>
            <option value="burnout_focus">Burnout, Overthinking & Focus</option>
            <option value="switch_startup">Job Switch / Startup Risk Window</option>
            <option value="wfh_vastu">WFH / Apartment Vastu Alignment</option>
            <option value="relationship_clarity">Relationship & Life Direction</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700">
            Workspace / Living Setup
          </label>
          <select
            value={livingSetup}
            onChange={(e) => setLivingSetup(e.target.value as LivingSetup)}
            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
          >
            <option value="rented_apartment">Rented Apartment / 1–3 BHK</option>
            <option value="pg_shared">Shared Flat / PG Room</option>
            <option value="own_home">Own Family Residence</option>
            <option value="hybrid_office">Hybrid Office + Home Desk</option>
          </select>
        </div>
      </div>

      {/* Goal textarea */}
      <div className="mt-4">
        <label className="block text-xs font-bold text-stone-700">
          What concrete outcome or clarity do you want in the next 90 days? *
        </label>
        <textarea
          required
          rows={3}
          value={lifeSkillGoal}
          onChange={(e) => setLifeSkillGoal(e.target.value)}
          placeholder="Example: Should I switch roles in Q2 or wait for appraisal? Also want to fix sleep & focus at my WFH desk."
          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white"
        />
      </div>

      {/* Google Storage File Upload (Kundali PDF or Floor Plan) */}
      <div className="mt-5 rounded-2xl border border-dashed border-amber-700/30 bg-amber-50/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
            <CloudUpload className="h-4 w-4 text-amber-700" />
            <span>Upload Kundali PDF or Home/Desk Floor Plan (Optional)</span>
          </div>
          <span className="text-[11px] font-medium text-stone-500">
            PNG, JPG, WebP or PDF · max 10 MB
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50">
            <UploadCloud className="h-3.5 w-3.5 text-amber-700" />
            <span>Upload Kundali Chart</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileUpload(file, "kundali_chart");
                e.currentTarget.value = "";
              }}
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50">
            <UploadCloud className="h-3.5 w-3.5 text-emerald-700" />
            <span>Upload Floor Plan / Desk Photo</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileUpload(file, "floor_plan");
                e.currentTarget.value = "";
              }}
            />
          </label>

          {uploading && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Uploading to Google Storage...
            </span>
          )}
        </div>

        {uploadError && (
          <p className="mt-2 text-xs font-semibold text-red-600">{uploadError}</p>
        )}

        {attachments.length > 0 && (
          <div className="mt-3 space-y-2">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  <span className="truncate font-semibold text-stone-800">
                    {att.name}
                  </span>
                  <span className="shrink-0 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                    {att.category === "floor_plan" ? "Floor Plan" : "Kundali"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((x) => x.id !== att.id))
                  }
                  className="text-stone-400 hover:text-red-600"
                  aria-label="Remove file"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkboxes */}
      <div className="mt-4 space-y-2.5 text-xs text-stone-600">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={joinWhatsappCircle}
            onChange={(e) => setJoinWhatsappCircle(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
          />
          <span>
            Also send me the invite to the{" "}
            <strong className="text-stone-900">
              Weekly Vedic + Life-Skills WhatsApp Clarity Circle
            </strong>{" "}
            (1 actionable Monday prompt, zero spam).
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={consentToStore}
            onChange={(e) => setConsentToStore(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600"
          />
          <span>
            I consent to securely storing my consultation intake and uploaded files in Google Cloud Storage for private 1:1 preparation.
          </span>
        </label>
      </div>

      {submitError && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {submitError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-amber-900/15 transition hover:bg-amber-700 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Archiving to Google Storage & Preparing WhatsApp...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" />
            <span>Save Profile & Connect on WhatsApp</span>
          </>
        )}
      </button>

      <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-stone-500">
        <Lock className="h-3 w-3" />
        <span>100% confidential · Never shared with third parties</span>
      </div>
    </form>
  );
}
