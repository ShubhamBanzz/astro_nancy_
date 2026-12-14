"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { UiLanguage } from "@/types/models";

interface EnquiryFormProps {
  siteId: string;
  lang: UiLanguage;
  heading: string;
  submitLabel: string;
  accentColor: string;
  productNames?: string[];
}

export function EnquiryForm({
  siteId,
  lang,
  heading,
  submitLabel,
  accentColor,
  productNames = [],
}: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          name,
          phone,
          email,
          message,
          source: "website_form",
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to send enquiry");
      }
      setSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send enquiry");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-slate-900">{heading}</h2>
      <p className="mt-1 text-xs text-slate-500">
        {lang === "hi"
          ? "अपना नंबर और आवश्यकता लिखें — हम सीधे आपसे संपर्क करेंगे।"
          : "Share your requirement and phone number for a quick quote."}
      </p>

      {sent ? (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {lang === "hi"
              ? "आपकी पूछताछ सफलतापूर्वक भेज दी गई है!"
              : "Enquiry received! The business owner has been notified."}
          </div>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-2 text-xs font-semibold underline"
          >
            {lang === "hi" ? "एक और पूछताछ भेजें" : "Send another enquiry"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === "hi" ? "आपका नाम *" : "Your Name *"}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={lang === "hi" ? "मोबाइल / WhatsApp *" : "Phone / WhatsApp *"}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={lang === "hi" ? "ईमेल (वैकल्पिक)" : "Email (Optional)"}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-slate-900"
          />

          {productNames.length > 0 && (
            <div>
              <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
                {lang === "hi"
                  ? "तुरंत उत्पाद चुनें (वैकल्पिक):"
                  : "Quick-select product (optional):"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {productNames.slice(0, 5).map((pName) => (
                  <button
                    key={pName}
                    type="button"
                    onClick={() =>
                      setMessage((prev) =>
                        prev.includes(pName)
                          ? prev
                          : `Interested in ${pName} — please share today's rate & delivery details.`
                      )
                    }
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-100"
                  >
                    + {pName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              lang === "hi"
                ? "आपको कौन से उत्पाद और कितनी मात्रा चाहिए?"
                : "Which products or quantities do you need?"
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
          />

          <button
            type="submit"
            disabled={submitting}
            style={{ backgroundColor: accentColor }}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {submitLabel}
          </button>
        </form>
      )}
    </div>
  );
}
