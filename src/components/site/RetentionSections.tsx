"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import type { UiLanguage } from "@/types/models";
import { Reveal } from "./MotionPrimitives";
import { pickLocalized } from "./SectionLibrary";

export function HowItWorksBlock({
  content,
  accentColor,
  primaryColor,
  lang,
}: {
  content: Record<string, unknown>;
  accentColor: string;
  primaryColor: string;
  lang: UiLanguage;
}) {
  const heading = pickLocalized(
    content.heading,
    lang,
    lang === "hi" ? "3 आसान चरणों में ऑर्डर करें" : "How Ordering Works"
  );
  const steps = Array.isArray(content.steps)
    ? (content.steps as Array<{ step?: string; title: unknown; desc: unknown }>)
    : [];
  if (steps.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
      <Reveal>
        <div className="mb-6">
          <span
            style={{ color: accentColor }}
            className="text-xs font-bold uppercase tracking-widest"
          >
            {lang === "hi" ? "सरल प्रक्रिया" : "Simple Process"}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h2>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {steps.map((item, idx) => (
          <Reveal key={idx} delayMs={idx * 80}>
            <div className="relative h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
              <div
                style={{ backgroundColor: primaryColor }}
                className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl font-mono text-sm font-extrabold text-white shadow-sm"
              >
                {item.step || String(idx + 1).padStart(2, "0")}
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {pickLocalized(item.title, lang)}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {pickLocalized(item.desc, lang)}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FaqAccordionBlock({
  content,
  whatsappHref,
  accentColor,
  lang,
}: {
  content: Record<string, unknown>;
  whatsappHref: string;
  accentColor: string;
  lang: UiLanguage;
}) {
  const heading = pickLocalized(
    content.heading,
    lang,
    lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"
  );
  const items = Array.isArray(content.items)
    ? (content.items as Array<{ q: unknown; a: unknown }>)
    : [];
  const [openIdx, setOpenIdx] = useState<number>(0);

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <Reveal>
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              style={{ color: accentColor }}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {lang === "hi" ? "खरीदार सहायता" : "Buyer Clarity"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {heading}
            </h2>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {lang === "hi" ? "और सवाल? WhatsApp करें" : "Ask on WhatsApp"}
          </a>
        </div>
      </Reveal>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <Reveal key={idx} delayMs={idx * 50}>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-slate-900 sm:text-base">
                    {pickLocalized(item.q, lang)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {pickLocalized(item.a, lang)}
                  </div>
                )}
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
