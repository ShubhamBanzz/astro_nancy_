"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { TRANSLATIONS } from "@/lib/i18n";
import type {
  BusinessDoc,
  SiteDoc,
  SurveyDoc,
  UiLanguage,
  UserDoc,
} from "@/types/models";

export interface SurveyBundleItem {
  survey: SurveyDoc;
  site: SiteDoc | null;
  business: BusinessDoc | null;
}

interface DashboardViewProps {
  lang: UiLanguage;
  user: UserDoc;
  items: SurveyBundleItem[];
  onRefresh: () => Promise<void>;
  onOpenSurvey: (surveyId: string) => void;
}

export function DashboardView({
  lang,
  user,
  items,
  onRefresh,
  onOpenSurvey,
}: DashboardViewProps) {
  const t = TRANSLATIONS[lang];
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [generatingSiteId, setGeneratingSiteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerateSite(siteId: string, slug: string) {
    setGeneratingSiteId(siteId);
    setError(null);
    try {
      await apiFetch(`/api/sites/${siteId}/generate`, { method: "POST" });
      await onRefresh();
      router.push(`/s/${slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate preview");
    } finally {
      setGeneratingSiteId(null);
    }
  }

  async function handleStartNew() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{ item: SurveyBundleItem }>("/api/surveys", {
        method: "POST",
        body: JSON.stringify({ mode: "blank" }),
      });
      await onRefresh();
      onOpenSurvey(res.item.survey.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create survey");
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadSeed() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{ item: SurveyBundleItem }>("/api/surveys", {
        method: "POST",
        body: JSON.stringify({ mode: "seed" }),
      });
      await onRefresh();
      setToast(t.demoLoadedToast);
      setTimeout(() => setToast(null), 3500);
      onOpenSurvey(res.item.survey.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load seed data");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 pb-16">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {t.dashboardTitle}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {user.displayName || user.email || user.phone || user.uid}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={busy}
            onClick={handleLoadSeed}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 active:scale-[0.99] disabled:opacity-60"
          >
            <Database className="h-4 w-4 text-amber-700" />
            {t.loadDemoBusiness}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleStartNew}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {t.startNewSurvey}
          </button>
        </div>
      </div>

      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {toast}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {t.myBusinesses} ({items.length})
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Sparkles className="h-6 w-6" />
          </div>
          <p className="mx-auto max-w-sm text-sm text-slate-600">
            {t.noSurveysYet}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(({ survey, site }) => {
            const pct = Math.min(
              100,
              Math.round(((survey.completedSteps.length || 1) / 10) * 100)
            );
            const name =
              survey.data.businessName.trim() ||
              (lang === "hi" ? "अधूरा बिज़नेस सर्वे" : "Untitled Business Survey");
            const isSubmitted = survey.status === "submitted";

            return (
              <div
                key={survey.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Building2 className="h-4 w-4 shrink-0 text-slate-500" />
                      <h3 className="truncate text-base font-bold text-slate-900">
                        {name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isSubmitted
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isSubmitted ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {isSubmitted ? t.statusSubmitted : t.statusDraft}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      {survey.data.city && <span>{survey.data.city}</span>}
                      <span>
                        {survey.data.products.filter((p) => p.name.trim()).length}{" "}
                        {lang === "hi" ? "उत्पाद" : "products"}
                      </span>
                      {site?.slug && (
                        <span className="font-mono text-[11px] text-slate-400">
                          /s/{site.slug}
                        </span>
                      )}
                    </div>

                    <div className="pt-1">
                      <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isSubmitted ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${isSubmitted ? 100 : pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {site && site.activeBriefVersion != null ? (
                      <Link
                        href={`/s/${site.slug}`}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        {lang === "hi" ? "प्रीव्यू देखें" : "Open Preview"}
                      </Link>
                    ) : site ? (
                      <button
                        type="button"
                        disabled={generatingSiteId === site.id}
                        onClick={() => void handleGenerateSite(site.id, site.slug)}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                      >
                        {generatingSiteId === site.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                        {lang === "hi" ? "AI वेबसाइट बनाएं" : "Generate Preview"}
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onOpenSurvey(survey.id)}
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 active:scale-[0.99]"
                    >
                      {isSubmitted ? t.editSurvey : t.resumeSurvey}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
