"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { uploadBusinessAsset } from "@/lib/firebase-client";
import { TRANSLATIONS } from "@/lib/i18n";
import {
  BUSINESS_TYPE_OPTIONS,
  USP_CHIP_OPTIONS,
  VISUAL_MOOD_OPTIONS,
  WEBSITE_LANGUAGE_OPTIONS,
} from "@/lib/survey-options";
import type {
  ProductItem,
  SurveyData,
  SurveyDoc,
  UiLanguage,
  UploadedAsset,
} from "@/types/models";

const TOTAL_STEPS = 11; // 10 input screens + 1 review screen

interface SurveyWizardProps {
  lang: UiLanguage;
  uid: string;
  initialSurvey: SurveyDoc;
  onExit: () => void;
}

function localDraftKey(surveyId: string) {
  return `dhanvera_survey_draft_${surveyId}`;
}

export function SurveyWizard({
  lang,
  uid,
  initialSurvey,
  onExit,
}: SurveyWizardProps) {
  const t = TRANSLATIONS[lang];
  const router = useRouter();
  const [generatingPreview, setGeneratingPreview] = useState(false);

  const [step, setStep] = useState<number>(
    Math.min(TOTAL_STEPS, Math.max(1, initialSurvey.currentStep || 1))
  );
  const [completedSteps, setCompletedSteps] = useState<number[]>(
    initialSurvey.completedSteps || []
  );
  const [data, setData] = useState<SurveyData>(() => {
    // Check if there is a newer local unsynced cache
    try {
      const cached = localStorage.getItem(localDraftKey(initialSurvey.id));
      if (cached) {
        const parsed = JSON.parse(cached) as {
          updatedAt: string;
          data: SurveyData;
        };
        if (parsed.updatedAt > initialSurvey.updatedAt && parsed.data) {
          return parsed.data;
        }
      }
    } catch {
      // ignore storage errors
    }
    return initialSurvey.data;
  });

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "saved"
  );
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedDone, setSubmittedDone] = useState(
    initialSurvey.status === "submitted"
  );
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Small inputs for list/chip adders
  const [customUspInput, setCustomUspInput] = useState("");
  const [serviceAreaInput, setServiceAreaInput] = useState("");
  const [certInput, setCertInput] = useState("");

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);

  // Persist to localStorage immediately on change, then debounce server PATCH
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    try {
      localStorage.setItem(
        localDraftKey(initialSurvey.id),
        JSON.stringify({ updatedAt: new Date().toISOString(), data })
      );
    } catch {
      // ignore quota errors
    }

    setSaveState("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(() => {
      void persistToServer(step, completedSteps, data, false);
    }, 650);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  async function persistToServer(
    targetStep: number,
    targetCompleted: number[],
    targetData: SurveyData,
    submit: boolean
  ): Promise<boolean> {
    setSaveState("saving");
    try {
      await apiFetch(`/api/surveys/${initialSurvey.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          currentStep: targetStep,
          completedSteps: targetCompleted,
          data: targetData,
          submit,
        }),
      });
      setSaveState("saved");
      if (submit) {
        try {
          localStorage.removeItem(localDraftKey(initialSurvey.id));
        } catch {
          // ignore
        }
      }
      return true;
    } catch (err) {
      setSaveState("error");
      if (submit) {
        setStepError(
          err instanceof Error ? err.message : "Could not submit survey."
        );
      }
      return false;
    }
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (data.businessName.trim().length < 2) {
        return lang === "hi"
          ? "कृपया अपने बिज़नेस का नाम लिखें।"
          : "Please enter your business name.";
      }
      if (data.ownerName.trim().length < 2) {
        return lang === "hi"
          ? "कृपया मालिक या संपर्क व्यक्ति का नाम लिखें।"
          : "Please enter the owner or contact name.";
      }
    }
    if (current === 2) {
      const validProducts = data.products.filter((p) => p.name.trim().length > 0);
      if (validProducts.length === 0) {
        return lang === "hi"
          ? "कृपया कम से कम 1 उत्पाद या सेवा जोड़ें।"
          : "Please add at least 1 product or service.";
      }
    }
    if (current === 4) {
      if (data.city.trim().length < 2) {
        return lang === "hi" ? "कृपया शहर का नाम लिखें।" : "Please enter your city.";
      }
      if (data.fullAddress.trim().length < 5) {
        return lang === "hi"
          ? "कृपया पूरा पता लिखें।"
          : "Please enter your full business address.";
      }
    }
    if (current === 5) {
      if (data.phone.trim().length < 7) {
        return lang === "hi"
          ? "कृपया सही फ़ोन नंबर लिखें।"
          : "Please enter a valid phone number.";
      }
      const wa = data.whatsappSameAsPhone ? data.phone : data.whatsapp;
      if (wa.trim().length < 7) {
        return lang === "hi"
          ? "कृपया सही WhatsApp नंबर लिखें।"
          : "Please enter a valid WhatsApp number.";
      }
    }
    return null;
  }

  async function goToStep(nextStep: number, skipValidation = false) {
    if (!skipValidation && nextStep > step) {
      const err = validateStep(step);
      if (err) {
        setStepError(err);
        return;
      }
    }
    setStepError(null);
    const updatedCompleted =
      nextStep > step
        ? Array.from(new Set([...completedSteps, step]))
        : completedSteps;
    setCompletedSteps(updatedCompleted);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
    await persistToServer(nextStep, updatedCompleted, data, false);
  }

  async function handleSaveAndExit() {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    await persistToServer(step, completedSteps, data, false);
    onExit();
  }

  async function handleFinalSubmit() {
    for (const s of [1, 2, 4, 5]) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }
    setStepError(null);
    setSubmitting(true);
    const cleanedData: SurveyData = {
      ...data,
      products: data.products.filter((p) => p.name.trim().length > 0),
      whatsapp: data.whatsappSameAsPhone ? data.phone : data.whatsapp,
      preferredDomains: data.preferredDomains.map((d) => d.trim()).slice(0, 3),
    };
    const allCompleted = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const ok = await persistToServer(11, allCompleted, cleanedData, true);
    setSubmitting(false);
    if (ok) {
      setData(cleanedData);
      setCompletedSteps(allCompleted);
      setSubmittedDone(true);
    }
  }

  // Product helpers
  function updateProduct(idx: number, patch: Partial<ProductItem>) {
    setData((prev) => {
      const next = [...prev.products];
      next[idx] = { ...next[idx]!, ...patch };
      return { ...prev, products: next };
    });
  }

  function addProduct() {
    if (data.products.length >= 12) return;
    setData((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        {
          id: `prod_${Date.now()}`,
          name: "",
          description: "",
          priceInr: "",
          priceOnRequest: true,
          photo: null,
        },
      ],
    }));
  }

  function removeProduct(idx: number) {
    setData((prev) => {
      const next = prev.products.filter((_, i) => i !== idx);
      return {
        ...prev,
        products:
          next.length > 0
            ? next
            : [
                {
                  id: `prod_${Date.now()}`,
                  name: "",
                  description: "",
                  priceInr: "",
                  priceOnRequest: true,
                  photo: null,
                },
              ],
      };
    });
  }

  // Upload handlers
  async function handleFileUpload(
    file: File,
    assetType: "logo" | "photos" | "products" | "catalogue",
    key: string,
    onDone: (asset: UploadedAsset) => void
  ) {
    setUploadingKey(key);
    setStepError(null);
    try {
      const asset = await uploadBusinessAsset({
        file,
        uid,
        businessId: initialSurvey.businessId,
        assetType,
      });
      onDone(asset);
    } catch (err) {
      setStepError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingKey(null);
    }
  }

  if (submittedDone && step === 11) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {t.surveyCompletedTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t.surveyCompletedDesc}
          </p>

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-left text-xs text-slate-600 space-y-1">
            <div>
              <span className="font-semibold text-slate-800">
                {lang === "hi" ? "बिज़नेस:" : "Business:"}
              </span>{" "}
              {data.businessName} ({data.city})
            </div>
            <div>
              <span className="font-semibold text-slate-800">
                {lang === "hi" ? "उत्पाद:" : "Products:"}
              </span>{" "}
              {data.products.filter((p) => p.name.trim()).length}
            </div>
            <div>
              <span className="font-semibold text-slate-800">
                {lang === "hi" ? "वेबसाइट भाषा:" : "Website Language:"}
              </span>{" "}
              {data.websiteLanguage.toUpperCase()}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={generatingPreview}
              onClick={async () => {
                setGeneratingPreview(true);
                setStepError(null);
                try {
                  const res = await apiFetch<{ site: { slug: string } }>(
                    `/api/sites/${initialSurvey.siteId}/generate`,
                    { method: "POST" }
                  );
                  router.push(`/s/${res.site.slug}`);
                } catch (err) {
                  setStepError(
                    err instanceof Error ? err.message : "Could not generate site"
                  );
                  setGeneratingPreview(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              {generatingPreview ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {lang === "hi"
                ? "AI वेबसाइट प्रीव्यू तैयार करें"
                : "Generate & Open AI Website Preview"}
            </button>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setSubmittedDone(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.editSurvey}
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t.backToDashboard}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);
  const currentStepMeta = t.steps[step]!;

  return (
    <div className="min-h-[calc(100vh-64px)] pb-28">
      {/* Progress & Save Bar */}
      <div className="sticky top-[61px] z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-xl px-4 py-2.5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              {t.stepOf
                .replace("{current}", String(step))
                .replace("{total}", String(TOTAL_STEPS))}
            </span>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                {saveState === "saving" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {t.saving}
                  </>
                ) : saveState === "error" ? (
                  <span className="text-rose-600">Offline cache saved</span>
                ) : (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    {t.savedJustNow}
                  </>
                )}
              </span>

              <button
                type="button"
                onClick={handleSaveAndExit}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Save className="h-3 w-3" />
                {t.saveAndExit}
              </button>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Step Card */}
      <div className="mx-auto max-w-xl px-4 pt-5">
        <div className="mb-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {currentStepMeta.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{currentStepMeta.subtitle}</p>
        </div>

        {stepError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {stepError}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          {/* STEP 1: Business Basics */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.businessName}
                </label>
                <input
                  type="text"
                  value={data.businessName}
                  onChange={(e) =>
                    setData((p) => ({ ...p, businessName: e.target.value }))
                  }
                  placeholder={t.fields.businessNamePh}
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.ownerName}
                </label>
                <input
                  type="text"
                  value={data.ownerName}
                  onChange={(e) =>
                    setData((p) => ({ ...p, ownerName: e.target.value }))
                  }
                  placeholder={t.fields.ownerNamePh}
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  {t.fields.businessType}
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {BUSINESS_TYPE_OPTIONS.map((opt) => {
                    const selected = data.businessType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setData((p) => ({ ...p, businessType: opt.value }))
                        }
                        className={`flex items-start justify-between rounded-xl border p-3.5 text-left transition ${
                          selected
                            ? "border-slate-900 bg-slate-900/5 ring-1 ring-slate-900"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {opt.label[lang]}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {opt.description[lang]}
                          </div>
                        </div>
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Products / Services */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">{t.fields.maxProductsHint}</p>

              {data.products.map((prod, idx) => (
                <div
                  key={prod.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      #{idx + 1}
                    </span>
                    {data.products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProduct(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.fields.remove}
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t.fields.productName}
                    </label>
                    <input
                      type="text"
                      value={prod.name}
                      onChange={(e) => updateProduct(idx, { name: e.target.value })}
                      placeholder={
                        lang === "hi"
                          ? "जैसे: TMT सरिया 12mm"
                          : "e.g., Fe-550D TMT Sariya Bars"
                      }
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t.fields.productDesc}
                    </label>
                    <textarea
                      rows={2}
                      value={prod.description}
                      onChange={(e) =>
                        updateProduct(idx, { description: e.target.value })
                      }
                      placeholder={
                        lang === "hi"
                          ? "ग्राहकों को साइज़, क्वालिटी या उपयोग बताएं"
                          : "Size, grade, or key benefit for buyers"
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <label className="inline-flex min-h-[38px] items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={prod.priceOnRequest}
                        onChange={(e) =>
                          updateProduct(idx, {
                            priceOnRequest: e.target.checked,
                            priceInr: e.target.checked ? "" : prod.priceInr,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-slate-900"
                      />
                      {t.fields.priceOnRequest}
                    </label>

                    {!prod.priceOnRequest && (
                      <div className="flex-1">
                        <input
                          type="text"
                          value={prod.priceInr || ""}
                          onChange={(e) =>
                            updateProduct(idx, { priceInr: e.target.value })
                          }
                          placeholder={`${t.fields.productPrice} (e.g. 58500 / MT)`}
                          className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-900"
                        />
                      </div>
                    )}
                  </div>

                  {/* Optional Product Photo */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {t.fields.productPhoto}
                    </label>
                    {prod.photo ? (
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2">
                        <img
                          src={prod.photo.url}
                          alt={prod.name || "Product"}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <span className="flex-1 truncate text-xs text-slate-600">
                          {prod.photo.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateProduct(idx, { photo: null })}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-slate-400">
                        {uploadingKey === `prod_${prod.id}` ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ImagePlus className="h-4 w-4" />
                        )}
                        <span>
                          {lang === "hi" ? "फ़ोटो चुनें" : "Upload photo"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void handleFileUpload(
                              file,
                              "products",
                              `prod_${prod.id}`,
                              (asset) => updateProduct(idx, { photo: asset })
                            );
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              ))}

              {data.products.length < 12 && (
                <button
                  type="button"
                  onClick={addProduct}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-100"
                >
                  <Plus className="h-4 w-4" />
                  {t.fields.addProduct} ({data.products.length}/12)
                </button>
              )}
            </div>
          )}

          {/* STEP 3: USPs */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className="mb-2.5 text-xs font-semibold text-slate-700">
                  {t.fields.uspSelectHint}
                </p>
                <div className="flex flex-wrap gap-2">
                  {USP_CHIP_OPTIONS.map((chip) => {
                    const active = data.uspChips.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() =>
                          setData((p) => ({
                            ...p,
                            uspChips: active
                              ? p.uspChips.filter((c) => c !== chip.id)
                              : [...p.uspChips, chip.id],
                          }))
                        }
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {chip.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.fields.customUspLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customUspInput}
                    onChange={(e) => setCustomUspInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && customUspInput.trim()) {
                        e.preventDefault();
                        setData((p) => ({
                          ...p,
                          customUsps: [...p.customUsps, customUspInput.trim()],
                        }));
                        setCustomUspInput("");
                      }
                    }}
                    placeholder={t.fields.customUspPh}
                    className="min-h-[44px] flex-1 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customUspInput.trim()) return;
                      setData((p) => ({
                        ...p,
                        customUsps: [...p.customUsps, customUspInput.trim()],
                      }));
                      setCustomUspInput("");
                    }}
                    className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
                  >
                    {t.fields.add}
                  </button>
                </div>

                {data.customUsps.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.customUsps.map((item, i) => (
                      <span
                        key={`${item}_${i}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-900"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() =>
                            setData((p) => ({
                              ...p,
                              customUsps: p.customUsps.filter((_, idx) => idx !== i),
                            }))
                          }
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Location & Markets */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.city}
                </label>
                <input
                  type="text"
                  value={data.city}
                  onChange={(e) => setData((p) => ({ ...p, city: e.target.value }))}
                  placeholder={t.fields.cityPh}
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.fullAddress}
                </label>
                <textarea
                  rows={3}
                  value={data.fullAddress}
                  onChange={(e) =>
                    setData((p) => ({ ...p, fullAddress: e.target.value }))
                  }
                  placeholder={t.fields.fullAddressPh}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.mapsLink}
                </label>
                <input
                  type="url"
                  value={data.googleMapsLink}
                  onChange={(e) =>
                    setData((p) => ({ ...p, googleMapsLink: e.target.value }))
                  }
                  placeholder={t.fields.mapsLinkPh}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.serviceAreas}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={serviceAreaInput}
                    onChange={(e) => setServiceAreaInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && serviceAreaInput.trim()) {
                        e.preventDefault();
                        setData((p) => ({
                          ...p,
                          serviceAreas: [...p.serviceAreas, serviceAreaInput.trim()],
                        }));
                        setServiceAreaInput("");
                      }
                    }}
                    placeholder={t.fields.serviceAreasPh}
                    className="min-h-[44px] flex-1 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!serviceAreaInput.trim()) return;
                      setData((p) => ({
                        ...p,
                        serviceAreas: [...p.serviceAreas, serviceAreaInput.trim()],
                      }));
                      setServiceAreaInput("");
                    }}
                    className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
                  >
                    {t.fields.add}
                  </button>
                </div>
                {data.serviceAreas.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {data.serviceAreas.map((area, i) => (
                      <span
                        key={`${area}_${i}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
                      >
                        {area}
                        <button
                          type="button"
                          onClick={() =>
                            setData((p) => ({
                              ...p,
                              serviceAreas: p.serviceAreas.filter((_, idx) => idx !== i),
                            }))
                          }
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Contact & Social */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.phone}
                </label>
                <input
                  type="tel"
                  value={data.phone}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      phone: e.target.value,
                      whatsapp: p.whatsappSameAsPhone ? e.target.value : p.whatsapp,
                    }))
                  }
                  placeholder="+91 98120 45678"
                  className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-slate-900"
                />
              </div>

              <label className="flex min-h-[40px] items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={data.whatsappSameAsPhone}
                  onChange={(e) =>
                    setData((p) => ({
                      ...p,
                      whatsappSameAsPhone: e.target.checked,
                      whatsapp: e.target.checked ? p.phone : p.whatsapp,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                {t.fields.whatsappSame}
              </label>

              {!data.whatsappSameAsPhone && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.fields.whatsapp}
                  </label>
                  <input
                    type="tel"
                    value={data.whatsapp}
                    onChange={(e) =>
                      setData((p) => ({ ...p, whatsapp: e.target.value }))
                    }
                    placeholder="+91 98120 45678"
                    className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 text-base outline-none focus:border-slate-900"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.email}
                </label>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => setData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="sales@yourbusiness.in"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.instagram}
                </label>
                <input
                  type="text"
                  value={data.instagramHandle}
                  onChange={(e) =>
                    setData((p) => ({ ...p, instagramHandle: e.target.value }))
                  }
                  placeholder="@yourbusiness"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                  {t.fields.facebook}
                </label>
                <input
                  type="text"
                  value={data.facebookPage}
                  onChange={(e) =>
                    setData((p) => ({ ...p, facebookPage: e.target.value }))
                  }
                  placeholder="https://facebook.com/yourbusiness"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Trade Details (Optional) */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.gstin}
                  </label>
                  <input
                    type="text"
                    value={data.gstin}
                    onChange={(e) =>
                      setData((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))
                    }
                    placeholder="06AABCS1429B1Z5"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm uppercase outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.iecCode}
                  </label>
                  <input
                    type="text"
                    value={data.iecCode}
                    onChange={(e) =>
                      setData((p) => ({ ...p, iecCode: e.target.value.toUpperCase() }))
                    }
                    placeholder="AABCS1429B"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm uppercase outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.yearEstablished}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={data.yearEstablished}
                    onChange={(e) =>
                      setData((p) => ({ ...p, yearEstablished: e.target.value }))
                    }
                    placeholder="2008"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.moq}
                  </label>
                  <input
                    type="text"
                    value={data.minimumOrderQuantity}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        minimumOrderQuantity: e.target.value,
                      }))
                    }
                    placeholder="e.g., 500 kg / 50 pieces"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.fields.certifications}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && certInput.trim()) {
                        e.preventDefault();
                        setData((p) => ({
                          ...p,
                          certifications: [...p.certifications, certInput.trim()],
                        }));
                        setCertInput("");
                      }
                    }}
                    placeholder="e.g., ISO 9001:2015, ISI, FSSAI"
                    className="min-h-[44px] flex-1 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!certInput.trim()) return;
                      setData((p) => ({
                        ...p,
                        certifications: [...p.certifications, certInput.trim()],
                      }));
                      setCertInput("");
                    }}
                    className="min-h-[44px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
                  >
                    {t.fields.add}
                  </button>
                </div>
                {data.certifications.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {data.certifications.map((cert, i) => (
                      <span
                        key={`${cert}_${i}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-900"
                      >
                        {cert}
                        <button
                          type="button"
                          onClick={() =>
                            setData((p) => ({
                              ...p,
                              certifications: p.certifications.filter(
                                (_, idx) => idx !== i
                              ),
                            }))
                          }
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 7: Brand Assets (Logo, up to 10 Photos, Catalogue PDF) */}
          {step === 7 && (
            <div className="space-y-5">
              {/* Logo */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  {t.fields.logoUpload}
                </label>
                {data.logo ? (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <img
                      src={data.logo.url}
                      alt="Business Logo"
                      className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {data.logo.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {Math.round(data.logo.sizeBytes / 1024)} KB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setData((p) => ({ ...p, logo: null }))}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex min-h-[68px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-slate-400">
                    {uploadingKey === "logo" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {lang === "hi" ? "लोगो अपलोड करें" : "Tap to upload logo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        void handleFileUpload(file, "logo", "logo", (asset) =>
                          setData((p) => ({ ...p, logo: asset }))
                        );
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Up to 10 Photos */}
              <div className="border-t border-slate-100 pt-4">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  {t.fields.photosUpload} ({data.photos.length}/10)
                </label>

                {data.photos.length > 0 && (
                  <div className="mb-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {data.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={photo.url}
                          alt={photo.name}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setData((p) => ({
                              ...p,
                              photos: p.photos.filter((x) => x.id !== photo.id),
                            }))
                          }
                          className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/80 p-1 text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {data.photos.length < 10 && (
                  <label className="flex min-h-[68px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-slate-400">
                    {uploadingKey === "photos" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    )}
                    {lang === "hi"
                      ? "दुकान / उत्पाद फ़ोटो चुनें"
                      : "Add business or product photos"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        const remaining = 10 - data.photos.length;
                        for (const file of files.slice(0, remaining)) {
                          await handleFileUpload(file, "photos", "photos", (asset) =>
                            setData((p) => ({
                              ...p,
                              photos: [...p.photos, asset].slice(0, 10),
                            }))
                          );
                        }
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Catalogue PDF */}
              <div className="border-t border-slate-100 pt-4">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  {t.fields.catalogueUpload}
                </label>
                {data.cataloguePdf ? (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {data.cataloguePdf.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(data.cataloguePdf.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setData((p) => ({ ...p, cataloguePdf: null }))}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex min-h-[60px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-slate-400">
                    {uploadingKey === "catalogue" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    {lang === "hi"
                      ? "PDF कैटलॉग अपलोड करें (वैकल्पिक)"
                      : "Upload PDF brochure / price list"}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        void handleFileUpload(file, "catalogue", "catalogue", (asset) =>
                          setData((p) => ({ ...p, cataloguePdf: asset }))
                        );
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* STEP 8: 6 Visual Mood Thumbnails + Optional Colours */}
          {step === 8 && (
            <div className="space-y-5">
              <div>
                <p className="mb-3 text-xs font-semibold text-slate-700">
                  {t.fields.visualMoodHint}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {VISUAL_MOOD_OPTIONS.map((mood) => {
                    const selected = data.visualMood === mood.id;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        onClick={() =>
                          setData((p) => ({
                            ...p,
                            visualMood: mood.id,
                            preferredPrimaryColor: mood.palette.primary,
                            preferredAccentColor: mood.palette.accent,
                          }))
                        }
                        className={`overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? "border-slate-900 ring-2 ring-slate-900"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {/* Mini website thumbnail preview */}
                        <div
                          className="p-3"
                          style={{ backgroundColor: mood.palette.background }}
                        >
                          <div
                            className="flex items-center justify-between rounded-lg px-2.5 py-2 text-white"
                            style={{ backgroundColor: mood.palette.primary }}
                          >
                            <div className="h-2 w-16 rounded bg-white/80" />
                            <div
                              className="h-3 w-8 rounded-full"
                              style={{ backgroundColor: mood.palette.accent }}
                            />
                          </div>
                          <div className="mt-2 grid grid-cols-3 gap-1.5">
                            <div className="h-8 rounded bg-white border border-slate-200/70" />
                            <div className="h-8 rounded bg-white border border-slate-200/70" />
                            <div className="h-8 rounded bg-white border border-slate-200/70" />
                          </div>
                        </div>

                        <div className="bg-white p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {mood.name[lang]}
                            </span>
                            {selected && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-500">
                            {mood.subtitle[lang]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.preferredPrimary}
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-2.5 py-1.5">
                    <input
                      type="color"
                      value={data.preferredPrimaryColor || "#0F172A"}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          preferredPrimaryColor: e.target.value,
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs text-slate-600">
                      {data.preferredPrimaryColor || "#0F172A"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.fields.preferredAccent}
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-2.5 py-1.5">
                    <input
                      type="color"
                      value={data.preferredAccentColor || "#EA580C"}
                      onChange={(e) =>
                        setData((p) => ({
                          ...p,
                          preferredAccentColor: e.target.value,
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs text-slate-600">
                      {data.preferredAccentColor || "#EA580C"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: Website Language */}
          {step === 9 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-700">
                {t.fields.websiteLanguageHint}
              </p>
              {WEBSITE_LANGUAGE_OPTIONS.map((opt) => {
                const selected = data.websiteLanguage === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setData((p) => ({ ...p, websiteLanguage: opt.value }))
                    }
                    className={`flex w-full items-start justify-between rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-slate-900 bg-slate-900/5 ring-1 ring-slate-900"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {opt.label[lang]}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {opt.hint[lang]}
                      </div>
                    </div>
                    <div
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 10: 3 Preferred Domain Names */}
          {step === 10 && (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-800">
                <Sparkles className="h-3.5 w-3.5" />
                {t.fields.phase3Badge}
              </div>

              <p className="text-xs text-slate-600">{t.fields.domainsHint}</p>

              {[0, 1, 2].map((idx) => (
                <div key={idx}>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "hi"
                      ? `पसंद #${idx + 1}`
                      : `Preference #${idx + 1}`}
                  </label>
                  <input
                    type="text"
                    value={data.preferredDomains[idx] || ""}
                    onChange={(e) => {
                      const val = e.target.value.toLowerCase().trim();
                      setData((p) => {
                        const next = [
                          p.preferredDomains[0] || "",
                          p.preferredDomains[1] || "",
                          p.preferredDomains[2] || "",
                        ];
                        next[idx] = val;
                        return { ...p, preferredDomains: next };
                      });
                    }}
                    placeholder={t.fields.domainPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm outline-none focus:border-slate-900"
                  />
                </div>
              ))}
            </div>
          )}

          {/* STEP 11: Review & Submit */}
          {step === 11 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <p className="font-bold text-slate-900">{t.fields.reviewTitle}</p>
                <p className="mt-0.5">{t.fields.reviewHint}</p>
              </div>

              {[
                {
                  stepNum: 1,
                  label: t.steps[1]!.title,
                  value: `${data.businessName || "—"} • ${data.ownerName || "—"} (${data.businessType})`,
                },
                {
                  stepNum: 2,
                  label: t.steps[2]!.title,
                  value: `${data.products.filter((p) => p.name.trim()).length} items: ${data.products
                    .filter((p) => p.name.trim())
                    .slice(0, 3)
                    .map((p) => p.name)
                    .join(", ")}`,
                },
                {
                  stepNum: 3,
                  label: t.steps[3]!.title,
                  value: `${data.uspChips.length + data.customUsps.length} selected`,
                },
                {
                  stepNum: 4,
                  label: t.steps[4]!.title,
                  value: `${data.city || "—"} — ${data.fullAddress || "—"}`,
                },
                {
                  stepNum: 5,
                  label: t.steps[5]!.title,
                  value: `Ph: ${data.phone || "—"} • WA: ${
                    data.whatsappSameAsPhone ? data.phone : data.whatsapp || "—"
                  } • IG: ${data.instagramHandle || "—"}`,
                },
                {
                  stepNum: 6,
                  label: t.steps[6]!.title,
                  value:
                    [
                      data.gstin && `GST: ${data.gstin}`,
                      data.yearEstablished && `Est. ${data.yearEstablished}`,
                      data.minimumOrderQuantity && `MOQ: ${data.minimumOrderQuantity}`,
                    ]
                      .filter(Boolean)
                      .join(" • ") || (lang === "hi" ? "कोई नहीं" : "None provided"),
                },
                {
                  stepNum: 7,
                  label: t.steps[7]!.title,
                  value: `Logo: ${data.logo ? "Yes" : "No"} • Photos: ${data.photos.length} • PDF: ${
                    data.cataloguePdf ? "Yes" : "No"
                  }`,
                },
                {
                  stepNum: 8,
                  label: t.steps[8]!.title,
                  value:
                    VISUAL_MOOD_OPTIONS.find((m) => m.id === data.visualMood)?.name[
                      lang
                    ] || data.visualMood,
                },
                {
                  stepNum: 9,
                  label: t.steps[9]!.title,
                  value: data.websiteLanguage.toUpperCase(),
                },
                {
                  stepNum: 10,
                  label: t.steps[10]!.title,
                  value:
                    data.preferredDomains.filter(Boolean).join(", ") ||
                    (lang === "hi" ? "कोई नहीं" : "None entered"),
                },
              ].map((row) => (
                <div
                  key={row.stepNum}
                  className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800">
                      {row.stepNum}. {row.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600 break-words">
                      {row.value}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void goToStep(row.stepNum, true)}
                    className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.fields.edit}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Thumb Navigation */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => void goToStep(step - 1, true)}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.back}
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => void goToStep(step + 1)}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 active:scale-[0.99]"
            >
              {t.next}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleFinalSubmit()}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.submitting}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {t.submitSurvey}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
