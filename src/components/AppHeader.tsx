"use client";

import Link from "next/link";
import { Globe, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import type { UiLanguage, UserDoc } from "@/types/models";

interface AppHeaderProps {
  lang: UiLanguage;
  onToggleLang: (lang: UiLanguage) => void;
  mode: "firebase" | "local_preview";
  user: UserDoc | null;
  onSignOut?: () => void;
}

export function AppHeader({
  lang,
  onToggleLang,
  mode,
  user,
  onSignOut,
}: AppHeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 hover:opacity-90">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-bold tracking-tight text-slate-900">
                {t.appTitle}
              </span>
              <span
                className={`hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  mode === "firebase"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {mode === "firebase" ? t.firebaseModeBadge : t.demoModeBadge}
              </span>
            </div>
            <p className="truncate text-xs text-slate-500">{t.tagline}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {/* Bilingual Switcher */}
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => onToggleLang("en")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                lang === "en"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Globe className="h-3 w-3" />
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLang("hi")}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                lang === "hi"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              हिंदी
            </button>
          </div>

          {user && (
            <div className="flex items-center gap-1.5">
              {user.role === "admin" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              )}
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={t.signOut}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-[0.98]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.signOut}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
