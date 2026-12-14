"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  Film,
  History,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import type { SiteBrief, SiteBriefDoc, SiteDoc, TemplateId } from "@/types/models";
import { SiteRenderer } from "./SiteRenderer";

const TEMPLATE_PILLS: Array<{ id: TemplateId; label: string }> = [
  { id: "atelier-industrial", label: "Apex Forge" },
  { id: "bazaar-classic", label: "Swadeshi Luxe" },
  { id: "corporate-edge", label: "Veritas B2B" },
];

export interface BriefVersionSummary {
  id: string;
  version: number;
  templateId: string;
  changeRequest: string | null;
  createdBy: string;
  createdAt: string;
}

interface PreviewShellProps {
  initialSite: SiteDoc;
  initialBriefDoc: SiteBriefDoc | null;
  initialVersions: BriefVersionSummary[];
}

const SUGGESTED_EDITS = [
  "Make the hero about our steel pipes",
  "Switch template to Corporate Edge",
  "Switch template to Bazaar Classic",
  "Switch template to Atelier Industrial",
];

export function PreviewShell({
  initialSite,
  initialBriefDoc,
  initialVersions,
}: PreviewShellProps) {
  const [site, setSite] = useState<SiteDoc>(initialSite);
  const [brief, setBrief] = useState<SiteBrief | null>(
    initialBriefDoc?.brief || null
  );
  const [versions, setVersions] = useState<BriefVersionSummary[]>(initialVersions);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function handleGenerateNow() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{
        site: SiteDoc;
        briefDoc: SiteBriefDoc;
      }>(`/api/sites/${site.id}/generate`, { method: "POST" });
      setSite(res.site);
      setBrief(res.briefDoc.brief);
      setVersions((prev) => [
        {
          id: res.briefDoc.id,
          version: res.briefDoc.version,
          templateId: res.briefDoc.brief.templateId,
          changeRequest: res.briefDoc.changeRequest || null,
          createdBy: res.briefDoc.createdBy,
          createdAt: res.briefDoc.createdAt,
        },
        ...prev,
      ]);
      setStatusMsg(`Generated v${res.briefDoc.version} preview!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleChatEdit(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{
        site: SiteDoc;
        briefDoc: SiteBriefDoc;
        versions: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/chat`, {
        method: "POST",
        body: JSON.stringify({ changeRequest: trimmed }),
      });
      setSite(res.site);
      setBrief(res.briefDoc.brief);
      setVersions(res.versions);
      setPrompt("");
      setStatusMsg(`Updated to v${res.briefDoc.version}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not apply change");
    } finally {
      setBusy(false);
    }
  }

  async function handleRollback(version: number) {
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{
        site: SiteDoc;
        briefDoc: SiteBriefDoc;
        versions: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/rollback`, {
        method: "POST",
        body: JSON.stringify({ version }),
      });
      setSite(res.site);
      setBrief(res.briefDoc.brief);
      setVersions(res.versions);
      setStatusMsg(`Rolled back to v${version}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rollback failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchTemplate(templateId: TemplateId) {
    if (!brief || brief.templateId === templateId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{
        site: SiteDoc;
        briefDoc: SiteBriefDoc;
        versions: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/template`, {
        method: "POST",
        body: JSON.stringify({ templateId }),
      });
      setSite(res.site);
      setBrief(res.briefDoc.brief);
      setVersions(res.versions);
      setStatusMsg(`Switched to ${templateId} (v${res.briefDoc.version})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not switch template");
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateVeoVideo() {
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{
        videoUrl: string | null;
        mode: string;
        message: string;
        site?: SiteDoc;
        briefDoc?: SiteBriefDoc;
        versions?: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/video`, { method: "POST" });

      if (res.site && res.briefDoc && res.versions) {
        setSite(res.site);
        setBrief(res.briefDoc.brief);
        setVersions(res.versions);
      }
      setStatusMsg(res.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate Google Veo video"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Preview Banner */}
      {site.status !== "live" && (
        <div className="sticky top-0 z-50 border-b border-amber-300 bg-amber-50/95 text-amber-950 backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex items-center gap-2 text-xs">
              <Link
                href="/builder"
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-slate-800 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2.5 py-0.5 font-bold uppercase tracking-wide text-[11px]">
                <Eye className="h-3 w-3" />
                Preview
              </span>
              {site.activeBriefVersion && (
                <span className="hidden md:inline font-mono text-[11px] text-amber-900">
                  v{site.activeBriefVersion}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {brief && (
                <div className="inline-flex items-center rounded-lg border border-amber-300 bg-white/90 p-0.5">
                  {TEMPLATE_PILLS.map((tpl) => {
                    const active = brief.templateId === tpl.id;
                    async function handleGenerateVeoVideo() {
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{
        videoUrl: string | null;
        mode: string;
        message: string;
        site?: SiteDoc;
        briefDoc?: SiteBriefDoc;
        versions?: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/video`, { method: "POST" });

      if (res.site && res.briefDoc && res.versions) {
        setSite(res.site);
        setBrief(res.briefDoc.brief);
        setVersions(res.versions);
      }
      setStatusMsg(res.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate Google Veo video"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
                      <button
                        key={tpl.id}
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSwitchTemplate(tpl.id)}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "bg-slate-900 text-white shadow-xs"
                            : "text-slate-700 hover:bg-amber-100/70"
                        }`}
                      >
                        {tpl.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {brief && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Edit via Chat / Versions</span>
                  <span className="sm:hidden">AI Edit</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!brief ? (
        <div className="mx-auto mt-12 max-w-md px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              {site.businessName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              No SiteBrief has been generated for this site yet.
            </p>
            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
                {error}
              </div>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={handleGenerateNow}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate AI Website Preview
            </button>
          </div>
        </div>
      ) : (
        <SiteRenderer siteId={site.id} brief={brief} />
      )}

      {/* Slide-over Chat & Version History Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  AI Site Editor & Version History
                </h2>
                <p className="text-[11px] text-slate-500">
                  Edits SiteBrief JSON only — never raw HTML
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close editor"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                  {error}
                </div>
              )}
              {statusMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {statusMsg}
                </div>
              )}

              {/* Chat Request Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleChatEdit(prompt);
                }}
                className="space-y-3"
              >
                <label className="block text-xs font-semibold text-slate-800">
                  Describe what you want to change
                </label>
                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder='e.g. "Make the hero about our steel pipes" or "Switch template to Corporate Edge"'
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
                />
                <button
                  type="submit"
                  disabled={busy || prompt.trim().length < 2}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Apply Change to SiteBrief
                </button>
              </form>

              {/* Quick Suggestions */}
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Quick Suggestions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_EDITS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleChatEdit(s)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Google Veo Hero Video Generator */}
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
                  <Film className="h-4 w-4 text-indigo-600" />
                  30s Welcome & Product Video (Google Veo)
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-indigo-900/80">
                  Render an MP4 hero video via Google Veo API (requires GEMINI_API_KEY) or use the built-in 30-second interactive reel.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGenerateVeoVideo()}
                  className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Film className="h-3.5 w-3.5" />
                  Generate / Refresh Veo Video
                </button>
              </div>

              {/* Version History & Rollback */}
              <div className="border-t border-slate-200 pt-4">
                <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <History className="h-4 w-4 text-slate-500" />
                  Version History ({versions.length})
                </div>

                <div className="space-y-2.5">
                  {versions.map((v) => {
                    const isActive = site.activeBriefVersion === v.version;
                    async function handleGenerateVeoVideo() {
    setBusy(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{
        videoUrl: string | null;
        mode: string;
        message: string;
        site?: SiteDoc;
        briefDoc?: SiteBriefDoc;
        versions?: BriefVersionSummary[];
      }>(`/api/sites/${site.id}/video`, { method: "POST" });

      if (res.site && res.briefDoc && res.versions) {
        setSite(res.site);
        setBrief(res.briefDoc.brief);
        setVersions(res.versions);
      }
      setStatusMsg(res.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate Google Veo video"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
                      <div
                        key={v.id}
                        className={`rounded-xl border p-3 text-xs ${
                          isActive
                            ? "border-slate-900 bg-slate-900/5"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-slate-900">
                            v{v.version} • {v.templateId}
                          </div>
                          {isActive ? (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              Active
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleRollback(v.version)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Rollback
                            </button>
                          )}
                        </div>
                        {v.changeRequest && (
                          <p className="mt-1 text-slate-600">{v.changeRequest}</p>
                        )}
                        <div className="mt-1 text-[10px] text-slate-400">
                          {new Date(v.createdAt).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
