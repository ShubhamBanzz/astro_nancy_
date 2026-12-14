"use client";

import { useEffect, useRef, useState } from "react";
import {
  Film,
  Music,
  Pause,
  Play,
  Sparkles,
  VolumeX,
} from "lucide-react";
import type { UiLanguage } from "@/types/models";

interface ShowcaseScene {
  id: string;
  startSec: number;
  endSec: number;
  image: string;
  badge: Record<UiLanguage, string>;
  title: Record<UiLanguage, string>;
  subtitle: Record<UiLanguage, string>;
}

const SCENES: ShowcaseScene[] = [
  {
    id: "step1",
    startSec: 0,
    endSec: 6,
    image: "/images/brand/dhanvera-hero.jpg",
    badge: { en: "01 · 3-Min Survey", hi: "01 · 3-मिनट सर्वे" },
    title: {
      en: "One Simple Phone Survey Automates Your Entire Digital Presence",
      hi: "फ़ोन पर एक आसान सर्वे से आपका पूरा डिजिटल बिज़नेस तैयार",
    },
    subtitle: {
      en: "Share your products, photos, city & WhatsApp in English or Hindi — save and resume anytime.",
      hi: "अपने उत्पाद, फ़ोटो, शहर और WhatsApp जानकारी हिंदी या अंग्रेज़ी में भरें।",
    },
  },
  {
    id: "step2",
    startSec: 6,
    endSec: 12,
    image: "/images/brand/automation-mesh.jpg",
    badge: { en: "02 · Gemini Brief JSON", hi: "02 · AI साइट ब्रीफ़" },
    title: {
      en: "Schema-Validated AI Architects Your Site — Zero Fake Claims",
      hi: "Zod-सत्यापित AI आपकी साइट बनाता है — बिना किसी झूठे दावे के",
    },
    subtitle: {
      en: "Gemini outputs structured JSON grounded 100% in your facts and renders into agency-grade React templates.",
      hi: "AI केवल आपकी असली जानकारी से वेबसाइट तैयार करता है।",
    },
  },
  {
    id: "step3",
    startSec: 12,
    endSec: 18,
    image: "/images/stock/steel-hero.jpg",
    badge: { en: "03 · 30s Video & Retention", hi: "03 · 30-सेकंड वीडियो" },
    title: {
      en: "30-Second Hero Video, Buyer FAQs & Conversion Psychology",
      hi: "30-सेकंड वेलकम वीडियो, FAQ और ग्राहक विश्वास डिज़ाइन",
    },
    subtitle: {
      en: "Built-in product reels, 3-step ordering clarity, and instant quote chips keep visitors engaged.",
      hi: "उत्पाद वीडियो और आसान पूछताछ बटन ग्राहकों को तुरंत जोड़ते हैं।",
    },
  },
  {
    id: "step4",
    startSec: 18,
    endSec: 24,
    image: "/images/brand/dhanvera-architect.jpg",
    badge: { en: "04 · WhatsApp & IG Engine", hi: "04 · WhatsApp और IG" },
    title: {
      en: "Every Visitor Clicks Directly Into Your WhatsApp & Enquiries",
      hi: "हर विज़िटर सीधे आपके WhatsApp और पूछताछ डैशबोर्ड से जुड़ता है",
    },
    subtitle: {
      en: "Floating WhatsApp, click-to-call, Instagram, Google Maps, and AI chat edits with version rollback.",
      hi: "WhatsApp, कॉल, मैप और AI चैट से तुरंत बदलाव की सुविधा।",
    },
  },
  {
    id: "step5",
    startSec: 24,
    endSec: 30,
    image: "/images/brand/dhanvera-hero.jpg",
    badge: { en: "05 · Live On Your Domain", hi: "05 · आपका अपना डोमेन" },
    title: {
      en: "From Survey to Live Custom Domain & SSL — Built for Indian SMBs",
      hi: "सर्वे से लाइव कस्टम डोमेन और SSL तक — भारतीय व्यापारियों के लिए",
    },
    subtitle: {
      en: "Preview first, edit in plain language, and launch with domain registration in your own name.",
      hi: "पहले प्रीव्यू देखें, बदलाव करें और अपने नाम के डोमेन पर लाइव करें।",
    },
  },
];

export function DhanveraShowcaseVideo({
  lang,
  musicEnabled,
  onToggleMusic,
  onStartForm,
}: {
  lang: UiLanguage;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onStartForm: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const totalSec = 30;
  const activeIdx = Math.min(
    SCENES.length - 1,
    Math.max(
      0,
      SCENES.findIndex((s) => elapsed >= s.startSec && elapsed < s.endSec)
    )
  );
  const activeScene = SCENES[activeIdx]!;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.2;
        return next >= totalSec ? 0 : next;
      });
    }, 200);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.28;
    if (musicEnabled && playing) {
      void audio.play().catch(() => {
        // Browser may require gesture; toggle button provides gesture
      });
    } else {
      audio.pause();
    }
  }, [musicEnabled, playing]);

  const pct = Math.min(100, Math.round((elapsed / totalSec) * 100));
  const formattedSec = String(Math.floor(elapsed)).padStart(2, "0");

  return (
    <div className="relative">
      <audio ref={audioRef} src="/audio/dhanvera-theme.wav" loop preload="none" />

      {/* Glowing ambient aura */}
      <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-cyan-500/25 via-amber-500/20 to-indigo-500/25 blur-2xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-2xl">
        {/* Video Viewport */}
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-video">
          <img
            key={activeScene.id}
            src={activeScene.image}
            alt={activeScene.title[lang]}
            className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
              playing ? "scale-110" : "scale-100"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/30" />

          {/* Top Bar inside video */}
          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-slate-950/75 px-3 py-1 text-[11px] font-bold text-cyan-300 backdrop-blur-md">
              <Film className="h-3 w-3" />
              {activeScene.badge[lang]}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMusic}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold backdrop-blur-md transition ${
                  musicEnabled
                    ? "border-amber-400/50 bg-amber-500/25 text-amber-200"
                    : "border-white/25 bg-black/55 text-white/90 hover:bg-black/75"
                }`}
              >
                {musicEnabled ? (
                  <>
                    <Music className="h-3.5 w-3.5 animate-pulse text-amber-300" />
                    <span>{lang === "hi" ? "संगीत चालू" : "Music On"}</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "संगीत चलाएं ♪" : "Play Music ♪"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause showcase video" : "Play showcase video"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-black/75"
              >
                {playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
              </button>
            </div>
          </div>

          {/* Lower Third Caption */}
          <div className="absolute inset-x-4 bottom-4 space-y-2 sm:inset-x-5 sm:bottom-5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
              <span>Dhanvera AI Engine</span>
              <span>0:{formattedSec} / 0:30</span>
            </div>
            <h3 className="text-base font-extrabold leading-snug text-white sm:text-xl">
              {activeScene.title[lang]}
            </h3>
            <p className="line-clamp-2 text-xs text-slate-200/90">
              {activeScene.subtitle[lang]}
            </p>
          </div>
        </div>

        {/* Scrubber & Chapter Strip */}
        <div className="border-t border-white/10 bg-slate-900/95 p-3">
          <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {SCENES.map((scene, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    setElapsed(scene.startSec);
                    setPlaying(true);
                  }}
                  className={`truncate rounded-lg px-2 py-1.5 text-left text-[10px] font-semibold transition ${
                    active
                      ? "bg-white text-slate-950 shadow-xs"
                      : "bg-white/5 text-slate-300 hover:bg-white/15"
                  }`}
                >
                  {scene.badge[lang]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onStartForm}
            className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-105"
          >
            <Sparkles className="h-4 w-4" />
            {lang === "hi"
              ? "अभी अपनी वेबसाइट बनाएं (3 मिनट फॉर्म)"
              : "Automate & Create Your Website Now (3-Min Form)"}
          </button>
        </div>
      </div>
    </div>
  );
}
