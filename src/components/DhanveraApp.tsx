"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import {
  getFirebaseBrowserAuth,
  isFirebaseBrowserEnabled,
  signOutBrowser,
} from "@/lib/firebase-client";
import { AppHeader } from "./AppHeader";
import { AuthCard } from "./AuthCard";
import { DashboardView, type SurveyBundleItem } from "./DashboardView";
import { SurveyWizard } from "./SurveyWizard";
import type { UiLanguage, UserDoc } from "@/types/models";

interface SessionResponse {
  authenticated: boolean;
  mode: "firebase" | "local_preview";
  user: UserDoc | null;
}

export function DhanveraApp({ initialSurveyId }: { initialSurveyId?: string }) {
  const [lang, setLang] = useState<UiLanguage>("en");
  const [mode, setMode] = useState<"firebase" | "local_preview">(
    isFirebaseBrowserEnabled() ? "firebase" : "local_preview"
  );
  const [user, setUser] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [surveys, setSurveys] = useState<SurveyBundleItem[]>([]);
  const [activeSurveyId, setActiveSurveyId] = useState<string | null>(
    initialSurveyId || null
  );

  const loadSessionAndSurveys = useCallback(async () => {
    try {
      const session = await apiFetch<SessionResponse>("/api/auth/session");
      setMode(session.mode);
      if (session.authenticated && session.user) {
        setUser(session.user);
        if (session.user.preferredUiLanguage) {
          setLang(session.user.preferredUiLanguage);
        }
        const list = await apiFetch<{ items: SurveyBundleItem[] }>("/api/surveys");
        setSurveys(list.items);
      } else {
        setUser(null);
        setSurveys([]);
      }
    } catch {
      setUser(null);
      setSurveys([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const auth = getFirebaseBrowserAuth();
    if (auth) {
      const unsub = onAuthStateChanged(auth, () => {
        void loadSessionAndSurveys();
      });
      return () => unsub();
    }
    void loadSessionAndSurveys();
  }, [loadSessionAndSurveys]);

  async function handleToggleLang(nextLang: UiLanguage) {
    setLang(nextLang);
    if (user) {
      try {
        await apiFetch("/api/auth/session", {
          method: "POST",
          body: JSON.stringify({
            action: "set_language",
            preferredUiLanguage: nextLang,
          }),
        });
      } catch {
        // non-blocking preference save
      }
    }
  }

  async function handleSignOut() {
    setActiveSurveyId(null);
    if (mode === "firebase") {
      await signOutBrowser();
    } else {
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo_logout" }),
      });
    }
    setUser(null);
    setSurveys([]);
  }

  function handleOpenSurvey(surveyId: string) {
    setActiveSurveyId(surveyId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("surveyId", surveyId);
      window.history.replaceState({}, "", url.toString());
    }
  }

  function handleExitSurvey() {
    setActiveSurveyId(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("surveyId");
      window.history.replaceState({}, "", url.toString());
    }
    void loadSessionAndSurveys();
  }

  const activeBundle = activeSurveyId
    ? surveys.find((s) => s.survey.id === activeSurveyId) || null
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader
        lang={lang}
        onToggleLang={handleToggleLang}
        mode={mode}
        user={user}
        onSignOut={user ? handleSignOut : undefined}
      />

      {loading ? (
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-slate-500" />
        </div>
      ) : !user ? (
        <AuthCard
          lang={lang}
          mode={mode}
          onAuthenticated={loadSessionAndSurveys}
        />
      ) : activeBundle ? (
        <SurveyWizard
          key={activeBundle.survey.id}
          lang={lang}
          uid={user.uid}
          initialSurvey={activeBundle.survey}
          onExit={handleExitSurvey}
        />
      ) : (
        <DashboardView
          lang={lang}
          user={user}
          items={surveys}
          onRefresh={loadSessionAndSurveys}
          onOpenSurvey={handleOpenSurvey}
        />
      )}
    </div>
  );
}
