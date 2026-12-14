"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  ClipboardList,
  Film,
  Globe,
  MessageCircle,
} from "lucide-react";
import type { UiLanguage } from "@/types/models";

interface PipelineNode {
  id: string;
  step: string;
  icon: typeof ClipboardList;
  title: Record<UiLanguage, string>;
  subtitle: Record<UiLanguage, string>;
  outputPreview: Record<UiLanguage, string>;
  accent: string;
}

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: "survey",
    step: "01",
    icon: ClipboardList,
    title: {
      en: "3-Min Business Survey",
      hi: "3-मिनट बिज़नेस सर्वे",
    },
    subtitle: {
      en: "Owner answers 10 simple phone screens in English or Hindi with auto-save.",
      hi: "मालिक फ़ोन पर 10 आसान सवाल हिंदी या अंग्रेज़ी में भरते हैं।",
    },
    outputPreview: {
      en: "Captured: Business Name, 12 Products, Photos, GSTIN, WhatsApp, Visual Mood",
      hi: "सेव हुआ: बिज़नेस नाम, 12 उत्पाद, फ़ोटो, GSTIN, WhatsApp, डिज़ाइन थीम",
    },
    accent: "from-cyan-500 to-blue-500",
  },
  {
    id: "brief",
    step: "02",
    icon: Bot,
    title: {
      en: "Gemini SiteBrief JSON",
      hi: "Gemini AI साइट ब्रीफ़",
    },
    subtitle: {
      en: "AI generates strictly Zod-validated JSON using ONLY real survey facts.",
      hi: "AI केवल असली जानकारी से सत्यापित JSON तैयार करता है।",
    },
    outputPreview: {
      en: '{ templateId: "atelier-industrial", palette, seo, sections: [...], schemaOrg }',
      hi: '{ templateId: "atelier-industrial", palette, seo, sections: [...], schemaOrg }',
    },
    accent: "from-indigo-500 to-purple-500",
  },
  {
    id: "video",
    step: "03",
    icon: Film,
    title: {
      en: "30s Video & Retention Copy",
      hi: "30-सेकंड वीडियो और कॉपी",
    },
    subtitle: {
      en: "Creates a 5-chapter 30s welcome reel, 3-step buying guide, and objection FAQs.",
      hi: "5-सीन का 30-सेकंड वीडियो, 3-स्टेप गाइड और FAQ अपने आप बनते हैं।",
    },
    outputPreview: {
      en: "0:30 Product Reel + EN/HI Copywriting + Buyer Clarity Accordions",
      hi: "0:30 उत्पाद वीडियो + हिंदी/अंग्रेज़ी कॉपी + ग्राहक FAQ",
    },
    accent: "from-amber-500 to-orange-500",
  },
  {
    id: "leads",
    step: "04",
    icon: MessageCircle,
    title: {
      en: "WhatsApp & Enquiry Automation",
      hi: "WhatsApp और पूछताछ ऑटोमेशन",
    },
    subtitle: {
      en: "Floating WhatsApp, click-to-call, Instagram, Maps & instant lead notifications.",
      hi: "WhatsApp बटन, कॉल, Instagram, मैप और तुरंत पूछताछ अलर्ट।",
    },
    outputPreview: {
      en: "wa.me/91... prefilled quotes + Firestore enquiries + AI chat edits",
      hi: "wa.me/91... डायरेक्ट कोटेशन + पूछताछ सेव + AI चैट बदलाव",
    },
    accent: "from-emerald-500 to-teal-500",
  },
  {
    id: "domain",
    step: "05",
    icon: Globe,
    title: {
      en: "Domain & SSL Launch",
      hi: "कस्टम डोमेन और SSL लाइव",
    },
    subtitle: {
      en: "Client approves preview, pays via Razorpay, and launches on their own domain.",
      hi: "प्रीव्यू पास करने के बाद अपने नाम के डोमेन पर साइट लाइव होती है।",
    },
    outputPreview: {
      en: "Registrant in client's name + DNS + SSL + /sitemap.xml & JSON-LD SEO",
      hi: "ग्राहक के नाम डोमेन + DNS + SSL + SEO साइटमैप",
    },
    accent: "from-pink-500 to-rose-500",
  },
];

export function AutomationPipeline({ lang }: { lang: UiLanguage }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_NODES.length);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const current = PIPELINE_NODES[activeIdx]!;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PIPELINE_NODES.map((node, idx) => {
          const Icon = node.icon;
          const active = idx === activeIdx;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition duration-300 ${
                active
                  ? "border-cyan-400/60 bg-slate-900 text-white shadow-xl shadow-cyan-500/10 -translate-y-0.5"
                  : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:bg-white/10"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${node.accent} text-white shadow-md`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-bold opacity-60">
                  {node.step}
                </span>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-bold text-white">
                  {node.title[lang]}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {node.subtitle[lang]}
                </p>
              </div>

              {active && (
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-cyan-400 to-amber-400" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Live Automated Output Inspector */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-slate-950/90 p-5 text-white shadow-lg sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              {lang === "hi"
                ? `ऑटोमेशन स्टेप ${current.step} आउटपुट`
                : `Automated Pipeline Output · Step ${current.step}`}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-200 sm:text-sm">
              {current.outputPreview[lang]}
            </div>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
          {lang === "hi" ? "100% स्वचालित" : "Automated"}
        </span>
      </div>
    </div>
  );
}
