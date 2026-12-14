"use client";

import { useState } from "react";
import type { ConfirmationResult } from "firebase/auth";
import { ArrowRight, Lock, Phone, Shield, Smartphone } from "lucide-react";
import {
  isFirebaseBrowserEnabled,
  sendPhoneOtpBrowser,
  signInWithGoogleBrowser,
} from "@/lib/firebase-client";
import { TRANSLATIONS } from "@/lib/i18n";
import type { UiLanguage } from "@/types/models";

interface AuthCardProps {
  lang: UiLanguage;
  mode: "firebase" | "local_preview";
  onAuthenticated: () => Promise<void>;
}

export function AuthCard({ lang, mode, onAuthenticated }: AuthCardProps) {
  const t = TRANSLATIONS[lang];
  const firebaseReady = mode === "firebase" && isFirebaseBrowserEnabled();

  const [phone, setPhone] = useState("+91 ");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogleBrowser();
      await onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const normalized = phone.replace(/\s+/g, "");
      const res = await sendPhoneOtpBrowser(normalized, "recaptcha-container");
      setConfirmation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmation) return;
    setError(null);
    setLoading(true);
    try {
      await confirmation.confirm(otp.trim());
      await onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(role: "owner" | "admin") {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "demo_login",
          role,
          preferredUiLanguage: lang,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Demo login failed");
      }
      await onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-6 max-w-md px-4 pb-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
            <Smartphone className="h-3.5 w-3.5" />
            {lang === "hi" ? "फ़ोन-फ़र्स्ट 3 मिनट सर्वे" : "Phone-first 3-minute setup"}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.signInTitle}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {t.signInSubtitle}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {firebaseReady ? (
          <div className="space-y-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
            >
              <span className="text-base font-bold text-blue-600">G</span>
              {t.continueGoogle}
            </button>

            <div className="relative flex items-center py-1">
              <div className="grow border-t border-slate-200" />
              <span className="mx-3 shrink text-xs font-medium text-slate-400">
                {t.orPhoneOtp}
              </span>
              <div className="grow border-t border-slate-200" />
            </div>

            {!confirmation ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.phoneLabel}
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      required
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
                >
                  {t.sendOtp}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.otpLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-center text-lg font-semibold tracking-widest outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {t.verifyOtp}
                </button>
              </form>
            )}
            <div id="recaptcha-container" />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-900">
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                <Lock className="h-3.5 w-3.5" />
                {lang === "hi"
                  ? "लोकल प्रीव्यू मोड सक्रिय है"
                  : "Local Preview Mode Active (Firebase keys not set)"}
              </div>
              {lang === "hi"
                ? "Google लॉगिन और फ़ोन OTP कोड तैयार हैं। .env.local में Firebase कुंजी जोड़ने पर वे लाइव हो जाएंगे। अभी आप नीचे एक टैप से टेस्ट कर सकते हैं:"
                : "Google Sign-In and Phone OTP are wired up and ready once NEXT_PUBLIC_FIREBASE_* keys are added in .env.local. For instant preview, sign in below:"}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin("owner")}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
            >
              {t.demoSignInOwner}
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin("admin")}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
            >
              <Shield className="h-4 w-4 text-indigo-600" />
              {t.demoSignInAdmin}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
